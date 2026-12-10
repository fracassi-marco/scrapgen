import sharp from "sharp";

import type {
  ImageGenerationRequest,
  ImageGenerator,
} from "../../domain/generation/image-generator.ts";
import type {
  GeneratedImage,
  ImageStorage,
  Logger,
} from "../../domain/shared/ports.ts";
import type { CloudflareFluxStrategy } from "../env.ts";
import { ART_SIZE, composeArt, composeStudy } from "./compose-art.ts";

/**
 * FLUX.2 [klein] on Workers AI requires every reference image to be smaller
 * than 512×512, and accepts at most four inputs (`input_image_0..3`). The
 * references are built at 480px and the result is scaled back to the 1200px
 * studio canvas.
 */
const REFERENCE_SIZE = 480;
const MAX_REFERENCE_IMAGES = 4;
const MAX_GENERATIVE_FABRICS = MAX_REFERENCE_IMAGES - 1;
const MAX_PROMPT_PIECES = 8;
const MAX_PROMPT_NAME_LENGTH = 60;

export type CloudflareFluxConfig = Readonly<{
  accountId: string;
  apiToken: string;
  model: string;
  timeoutMs: number;
  strategy: CloudflareFluxStrategy;
}>;

export type CloudflareFluxDeps = Readonly<{
  storage: ImageStorage;
  logger: Logger;
}>;

/**
 * Optional AI adapter with two strategies:
 *
 * - `generative` (default): sends the untouched object photo plus one fabric
 *   reference per component and lets the model decide how to apply them.
 * - `refine`: dresses the object deterministically first and asks the model to
 *   add drape and texture to that composite.
 *
 * Any failure (network, quota, invalid response) falls back to the
 * deterministic composite, so generation never blocks on the free tier.
 */
export class CloudflareFluxImageGenerator implements ImageGenerator {
  private readonly config: CloudflareFluxConfig;
  private readonly storage: ImageStorage;
  private readonly logger: Logger;

  constructor(config: CloudflareFluxConfig, deps: CloudflareFluxDeps) {
    this.config = config;
    this.storage = deps.storage;
    this.logger = deps.logger;
  }

  async generate(request: ImageGenerationRequest): Promise<GeneratedImage> {
    const { art, base, mask } = await composeArt(request, this.storage);
    const strategy = this.strategyFor(request);

    let generated: Buffer;
    try {
      generated =
        strategy === "generative"
          ? await this.applyFabrics(base, mask, request)
          : await this.refine(art, mask, request);
      this.logger.info(
        {
          patternId: request.pattern.id,
          model: this.config.model,
          strategy,
          segmented: mask !== null,
        },
        "ai image generation completed",
      );
    } catch (error) {
      this.logger.warn(
        {
          patternId: request.pattern.id,
          model: this.config.model,
          strategy,
          error,
        },
        "ai image generation failed, using deterministic composite",
      );
      generated = art;
    }

    const output = await composeStudy(
      generated,
      request,
      this.storage,
      this.logger,
    );

    return { bytes: new Uint8Array(output), contentType: "image/jpeg" };
  }

  private strategyFor(request: ImageGenerationRequest): CloudflareFluxStrategy {
    const strategy = selectStrategy(
      this.config.strategy,
      request.assignments.length,
    );

    if (this.config.strategy === "generative" && strategy === "refine") {
      this.logger.warn(
        {
          patternId: request.pattern.id,
          assignments: request.assignments.length,
          max: MAX_GENERATIVE_FABRICS,
        },
        "too many fabrics for the generative strategy, refining the deterministic composite",
      );
    }

    return strategy;
  }

  /**
   * Generative path: the model sees the object photo alone (image 0) and one
   * fabric per component (images 1..3), and applies the fabrics itself.
   */
  private async applyFabrics(
    base: Buffer,
    mask: Buffer | null,
    request: ImageGenerationRequest,
  ): Promise<Buffer> {
    const references: Buffer[] = [await toReference(base, "fill")];

    for (const assignment of request.assignments) {
      const file = await this.storage.get(assignment.fabric.imageKey);
      references.push(await toReference(file.bytes, "cover"));
    }

    const edited = await this.edit(
      references,
      buildGenerativeFluxPrompt(request),
    );

    return windowToObject(edited, base, mask);
  }

  /**
   * Refinement path: the deterministic composite is used as the only
   * reference, so geometry and colours are already decided.
   */
  private async refine(
    art: Buffer,
    mask: Buffer | null,
    request: ImageGenerationRequest,
  ): Promise<Buffer> {
    const reference = await toReference(art, "fill");
    const edited = await this.edit([reference], buildFluxPrompt(request));

    return windowToObject(edited, art, mask);
  }

  private async edit(
    references: readonly Buffer[],
    prompt: string,
  ): Promise<Uint8Array> {
    const form = new FormData();
    form.set("prompt", prompt);

    references.slice(0, MAX_REFERENCE_IMAGES).forEach((reference, index) => {
      form.set(
        `input_image_${index}`,
        new Blob([new Uint8Array(reference)], { type: "image/jpeg" }),
        `reference-${index}.jpg`,
      );
    });

    const response = await fetch(this.endpoint(), {
      method: "POST",
      headers: { Authorization: `Bearer ${this.config.apiToken}` },
      body: form,
      signal: AbortSignal.timeout(this.config.timeoutMs),
    });

    const body = new Uint8Array(await response.arrayBuffer());
    if (!response.ok) {
      throw new Error(
        `Cloudflare Workers AI responded ${response.status}: ${normalizeText(new TextDecoder().decode(body))}`,
      );
    }

    return parseWorkersAiImage(response.headers.get("content-type"), body);
  }

  private endpoint(): string {
    return `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(this.config.accountId)}/ai/run/${this.config.model}`;
  }
}

/**
 * Picks the strategy for a request. Generative editing can only receive three
 * fabric references, so larger selections fall back to the refinement path.
 */
export function selectStrategy(
  configured: CloudflareFluxStrategy,
  assignmentCount: number,
): CloudflareFluxStrategy {
  if (configured !== "generative") {
    return "refine";
  }
  return assignmentCount <= MAX_GENERATIVE_FABRICS ? "generative" : "refine";
}

/**
 * Prompt for the generative strategy: the model receives the raw object and the
 * fabrics, and has to decide how each fabric wraps the object.
 */
export function buildGenerativeFluxPrompt(
  request: ImageGenerationRequest,
): string {
  const mapping = request.assignments
    .slice(0, MAX_GENERATIVE_FABRICS)
    .map(
      (assignment, index) =>
        `reference image ${index + 1} is ${promptName(assignment.fabric.name)} for the ${promptName(assignment.component.name)}`,
    )
    .join("; ");

  return [
    "Image 0 shows an object and the other images are fabric references.",
    `Dress the object with these fabrics: ${mapping}.`,
    "Decide yourself how each fabric wraps the object and where its seams fall.",
    "Keep the object's exact silhouette, proportions, seams, zippers, buckles, stitching, position and camera angle, and leave the background unchanged.",
    "Make the fabric follow the object's volume with natural drape, folds, soft shadows and thread-level texture, matching the fabric colour and print.",
    "Do not add or remove objects, do not change the shape, and do not invent new text.",
  ].join(" ");
}

/**
 * Prompt for the refinement strategy: the deterministic composite already
 * decides geometry and colours, so the model only improves how the cloth reads.
 */
export function buildFluxPrompt(request: ImageGenerationRequest): string {
  const pieces = request.assignments
    .slice(0, MAX_PROMPT_PIECES)
    .map(
      (assignment) =>
        `${promptName(assignment.component.name)} in ${promptName(assignment.fabric.name)}`,
    )
    .join(", ");

  return [
    "Edit reference image 0. It is a product photo of a sewing project: the photographed object is already covered with the fabric shown.",
    "Repaint it as a realistic photograph of that same object made from this fabric. Keep its exact silhouette, proportions, seams, zippers, buckles, stitching and fabric print, and leave the background untouched.",
    "Make the fabric follow the object's volume with natural drape, folds, soft shadows and thread-level texture, so it no longer looks like a flat sheet laid on top.",
    "Do not add or remove objects and do not invent new text.",
    `Pieces: ${pieces}.`,
  ].join(" ");
}

/**
 * Workers AI returns either raw image bytes or a JSON envelope with a base64
 * image, depending on the model. Both shapes are accepted.
 */
export function parseWorkersAiImage(
  contentType: string | null,
  body: Uint8Array,
): Uint8Array {
  if (contentType?.startsWith("image/") || looksLikeImage(body)) {
    return body;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(body));
  } catch {
    throw new Error("Cloudflare Workers AI returned an unreadable response.");
  }

  if (!isRecord(payload)) {
    throw new Error("Cloudflare Workers AI returned an unreadable response.");
  }

  if (payload.success === false) {
    throw new Error(
      `Cloudflare Workers AI rejected the request: ${readErrors(payload)}`,
    );
  }

  if (isRecord(payload.result) && typeof payload.result.image === "string") {
    return decodeBase64(payload.result.image);
  }
  if (typeof payload.image === "string") {
    return decodeBase64(payload.image);
  }

  throw new Error("Cloudflare Workers AI response did not contain an image.");
}

async function toReference(
  bytes: Uint8Array,
  fit: "fill" | "cover",
): Promise<Buffer> {
  return sharp(bytes)
    .rotate()
    .resize(REFERENCE_SIZE, REFERENCE_SIZE, { fit })
    .jpeg({ quality: 92 })
    .toBuffer();
}

/**
 * The model may repaint the whole frame. Its result is kept only inside the
 * object silhouette and composited over the original art, so the photographed
 * background can never be repainted. Without a silhouette the result is used
 * as-is.
 */
async function windowToObject(
  edited: Uint8Array,
  base: Buffer,
  mask: Buffer | null,
): Promise<Buffer> {
  const resized = await sharp(edited)
    .resize(ART_SIZE, ART_SIZE, { fit: "fill" })
    .png()
    .toBuffer();

  if (!mask) {
    return resized;
  }

  const windowed = await sharp(resized)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();

  return sharp(base).composite([{ input: windowed }]).png().toBuffer();
}

function decodeBase64(value: string): Uint8Array {
  const bytes = Buffer.from(value, "base64");
  if (bytes.byteLength === 0) {
    throw new Error("Cloudflare Workers AI returned an empty image.");
  }
  return new Uint8Array(bytes);
}

/** Some models answer raw bytes with a generic Content-Type. */
function looksLikeImage(body: Uint8Array): boolean {
  const png =
    body[0] === 0x89 &&
    body[1] === 0x50 &&
    body[2] === 0x4e &&
    body[3] === 0x47;
  const jpeg = body[0] === 0xff && body[1] === 0xd8 && body[2] === 0xff;
  return png || jpeg;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readErrors(payload: Record<string, unknown>): string {
  const errors = payload.errors;
  if (Array.isArray(errors)) {
    const messages = errors
      .map((entry) =>
        isRecord(entry) && typeof entry.message === "string"
          ? entry.message
          : "",
      )
      .filter((message) => message.length > 0);
    if (messages.length > 0) {
      return messages.join("; ");
    }
  }
  return "unknown error";
}

function promptName(value: string): string {
  return normalizeText(value, MAX_PROMPT_NAME_LENGTH);
}

function normalizeText(value: string, maxLength = 300): string {
  const normalized = value.replaceAll(/\s+/g, " ").trim();
  return normalized.length <= maxLength
    ? normalized
    : `${normalized.slice(0, maxLength - 1)}…`;
}
