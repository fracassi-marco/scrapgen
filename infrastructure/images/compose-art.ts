import sharp from "sharp";

import type { GenerationAssignment } from "../../domain/generation/generation.ts";
import type { ImageGenerationRequest } from "../../domain/generation/image-generator.ts";
import type { PatternRegion } from "../../domain/pattern/pattern.ts";
import type { ImageStorage, Logger } from "../../domain/shared/ports.ts";
import { detectObjectMask, type ObjectMask } from "./object-mask.ts";

export const ART_SIZE = 1200;
const LEGEND_HEIGHT = 214;
const TOTAL_HEIGHT = ART_SIZE + LEGEND_HEIGHT;
const PADDING = 56;
const MAX_LEGEND_SWATCHES = 5;

export type ComposedArt = Readonly<{
  /** 1200px square: the pattern photo dressed with the chosen fabrics. */
  art: Buffer;
  /** 1200px square: the pattern photo alone, before any fabric is applied. */
  base: Buffer;
  /** Object silhouette of the pattern photo, or null when it cannot be detected. */
  mask: Buffer | null;
}>;

type CompositeLayer = {
  input: Buffer;
  left: number;
  top: number;
  blend?: "over" | "multiply";
};

type Swatch = {
  componentName: string;
  fabricName: string;
  dataUri: string;
};

/**
 * Renders the deterministic 1200px square "art" band: the pattern photo with
 * each component region dressed in its chosen fabric.
 */
export async function composeArt(
  request: ImageGenerationRequest,
  storage: ImageStorage,
): Promise<ComposedArt> {
  const [patternFile, ...fabricFiles] = await Promise.all([
    storage.get(request.pattern.imageKey),
    ...request.assignments.map((assignment) =>
      storage.get(assignment.fabric.imageKey),
    ),
  ]);

  const objectMask = await detectObjectMask(patternFile.bytes, ART_SIZE);

  const base = await sharp(patternFile.bytes)
    .rotate()
    .resize(ART_SIZE, ART_SIZE, {
      fit: "contain",
      background: "#f2ece2",
    })
    .png()
    .toBuffer();

  const layers: CompositeLayer[] = [];
  const showRegionLabels = request.assignments.length > 1;

  for (let index = 0; index < request.assignments.length; index += 1) {
    const assignment = request.assignments[index];
    const fabricFile = fabricFiles[index];
    if (!assignment || !fabricFile) {
      continue;
    }

    const rectangle = toPixels(assignment.component.region);
    if (rectangle.width < 4 || rectangle.height < 4) {
      continue;
    }

    const fabric = await sharp(fabricFile.bytes)
      .rotate()
      .resize(rectangle.width, rectangle.height, {
        fit: "cover",
        position: "centre",
      })
      .ensureAlpha()
      .png()
      .toBuffer();

    const patch = await maskedPatch(fabric, rectangle, 0.6, objectMask);
    const tint = await maskedPatch(fabric, rectangle, 0.5, objectMask);

    layers.push({
      input: patch,
      left: rectangle.left,
      top: rectangle.top,
      blend: "multiply",
    });

    layers.push({
      input: tint,
      left: rectangle.left,
      top: rectangle.top,
    });

    // A rectangular outline only makes sense when the fabric is a rectangle.
    // On a segmented object it would draw a sticker border across the photo.
    if (!objectMask) {
      layers.push({
        input: Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${rectangle.width}" height="${rectangle.height}">
            <rect x="1.5" y="1.5" width="${rectangle.width - 3}" height="${rectangle.height - 3}" rx="${cornerRadius(rectangle)}" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="3" />
          </svg>`,
        ),
        left: rectangle.left,
        top: rectangle.top,
      });
    }

    if (showRegionLabels) {
      const label = truncate(assignment.component.name, 28);
      const labelWidth = Math.min(
        rectangle.width - 24,
        Math.max(64, label.length * 8 + 26),
      );
      layers.push({
        input: Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${labelWidth}" height="30">
            <rect width="${labelWidth}" height="30" rx="15" fill="#20261f" fill-opacity="0.82" />
            <text x="13" y="20" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="#ffffff">${escapeXml(label)}</text>
          </svg>`,
        ),
        left: rectangle.left + 12,
        top: rectangle.top + 12,
      });
    }
  }

  if (layers.length === 0) {
    return { art: base, base, mask: objectMask?.png ?? null };
  }

  const art = await sharp(base).composite(layers).png().toBuffer();
  return { art, base, mask: objectMask?.png ?? null };
}

/**
 * Appends the white legend band (pattern name, component and fabric swatches)
 * under the art band and encodes the final study as JPEG.
 */
export async function composeStudy(
  art: Buffer,
  request: ImageGenerationRequest,
  storage: ImageStorage,
  logger: Logger,
): Promise<Buffer> {
  const swatches = await Promise.all(
    request.assignments
      .slice(0, MAX_LEGEND_SWATCHES)
      .map((assignment) => renderSwatch(assignment, storage)),
  );
  const hiddenCount = Math.max(
    0,
    request.assignments.length - swatches.length,
  );

  const legend = Buffer.from(
    renderLegend({
      patternName: request.pattern.name,
      componentCount: request.assignments.length,
      swatches,
      hiddenCount,
    }),
  );

  const output = await sharp({
    create: {
      width: ART_SIZE,
      height: TOTAL_HEIGHT,
      channels: 3,
      background: "#ffffff",
    },
  })
    .composite([
      { input: art, left: 0, top: 0 },
      { input: legend, left: 0, top: ART_SIZE },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();

  logger.debug(
    {
      patternId: request.pattern.id,
      components: request.assignments.length,
      bytes: output.byteLength,
    },
    "composite image rendered",
  );

  return output;
}

async function renderSwatch(
  assignment: GenerationAssignment,
  storage: ImageStorage,
): Promise<Swatch> {
  const file = await storage.get(assignment.fabric.imageKey);
  const buffer = await sharp(file.bytes)
    .rotate()
    .resize(64, 64, { fit: "cover", position: "centre" })
    .png()
    .toBuffer();

  return {
    componentName: assignment.component.name,
    fabricName: assignment.fabric.name,
    dataUri: `data:image/png;base64,${buffer.toString("base64")}`,
  };
}

function toPixels(region: PatternRegion): {
  left: number;
  top: number;
  width: number;
  height: number;
} {
  const left = Math.max(0, Math.min(ART_SIZE, Math.round(region.x * ART_SIZE)));
  const top = Math.max(0, Math.min(ART_SIZE, Math.round(region.y * ART_SIZE)));
  const width = Math.max(
    0,
    Math.min(ART_SIZE - left, Math.round(region.width * ART_SIZE)),
  );
  const height = Math.max(
    0,
    Math.min(ART_SIZE - top, Math.round(region.height * ART_SIZE)),
  );
  return { left, top, width, height };
}

async function maskedPatch(
  fabric: Buffer,
  rectangle: { left: number; top: number; width: number; height: number },
  opacity: number,
  objectMask: ObjectMask | null,
): Promise<Buffer> {
  const rounded = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${rectangle.width}" height="${rectangle.height}">
      <rect width="${rectangle.width}" height="${rectangle.height}" rx="${cornerRadius(rectangle)}" fill="#ffffff" fill-opacity="${opacity}" />
    </svg>`,
  );

  const layers: { input: Buffer; blend: "dest-in" }[] = [
    { input: rounded, blend: "dest-in" },
  ];

  if (objectMask) {
    const cropped = await sharp(objectMask.png)
      .extract({
        left: rectangle.left,
        top: rectangle.top,
        width: rectangle.width,
        height: rectangle.height,
      })
      .png()
      .toBuffer();
    layers.push({ input: cropped, blend: "dest-in" });
  }

  return sharp(fabric).composite(layers).png().toBuffer();
}

function cornerRadius(rectangle: { width: number; height: number }): number {
  return Math.max(
    4,
    Math.round(Math.min(rectangle.width, rectangle.height) * 0.04),
  );
}

function renderLegend(input: {
  patternName: string;
  componentCount: number;
  swatches: readonly Swatch[];
  hiddenCount: number;
}): string {
  const columns = input.swatches.length + (input.hiddenCount > 0 ? 1 : 0);
  const available = ART_SIZE - PADDING * 2;
  const columnWidth = columns > 0 ? available / columns : available;
  const swatchSize = 58;
  const textWidth = Math.max(90, columnWidth - swatchSize - 20);
  const maxLabelCharacters = Math.max(8, Math.floor(textWidth / 8.2));

  const swatchMarkup = input.swatches
    .map((swatch, index) => {
      const x = PADDING + index * columnWidth;
      const y = 104;
      return `
        <clipPath id="swatch-clip-${index}">
          <rect x="${x}" y="${y}" width="${swatchSize}" height="${swatchSize}" rx="14" />
        </clipPath>
        <image href="${swatch.dataUri}" x="${x}" y="${y}" width="${swatchSize}" height="${swatchSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#swatch-clip-${index})" />
        <rect x="${x}" y="${y}" width="${swatchSize}" height="${swatchSize}" rx="14" fill="none" stroke="#20261f" stroke-opacity="0.12" />
        <text x="${x + swatchSize + 14}" y="${y + 24}" font-family="Helvetica, Arial, sans-serif" font-size="15" font-weight="600" fill="#20261f">${escapeXml(truncate(swatch.componentName, maxLabelCharacters))}</text>
        <text x="${x + swatchSize + 14}" y="${y + 46}" font-family="Helvetica, Arial, sans-serif" font-size="14" fill="#6f756a">${escapeXml(truncate(swatch.fabricName, maxLabelCharacters))}</text>
      `;
    })
    .join("");

  const hiddenMarkup =
    input.hiddenCount > 0
      ? `<text x="${PADDING + input.swatches.length * columnWidth}" y="${104 + swatchSize / 2 + 5}" font-family="Helvetica, Arial, sans-serif" font-size="14" fill="#6f756a">+${input.hiddenCount} more</text>`
      : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ART_SIZE}" height="${LEGEND_HEIGHT}">
    <rect width="${ART_SIZE}" height="${LEGEND_HEIGHT}" fill="#ffffff" />
    <line x1="${PADDING}" y1="0.5" x2="${ART_SIZE - PADDING}" y2="0.5" stroke="#e4ded2" />
    <text x="${PADDING}" y="58" font-family="Georgia, 'Times New Roman', serif" font-size="34" fill="#20261f">${escapeXml(truncate(input.patternName, 52))}</text>
    <text x="${PADDING}" y="84" font-family="Helvetica, Arial, sans-serif" font-size="14" fill="#6f756a">Fabric study · ${input.componentCount} ${input.componentCount === 1 ? "component" : "components"}</text>
    <text x="${ART_SIZE - PADDING}" y="58" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="12" letter-spacing="3" fill="#9a9f94">SCRAPGEN</text>
    ${swatchMarkup}
    ${hiddenMarkup}
  </svg>`;
}

function truncate(value: string, maxLength: number): string {
  const characters = [...value];
  if (characters.length <= maxLength) {
    return value;
  }
  return `${characters.slice(0, maxLength - 1).join("")}…`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
