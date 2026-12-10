import sharp from "sharp";

import type { ImageGenerationRequest } from "../../domain/generation/image-generator.ts";
import type { CreationRegion } from "../../domain/creation/creation.ts";
import type { ImageStorage } from "../../domain/shared/ports.ts";
import { detectObjectMask, type ObjectMask } from "./object-mask.ts";

export const ART_SIZE = 1200;

export type ComposedArt = Readonly<{
  /** 1200px square: the creation photo dressed with the chosen scraps. */
  art: Buffer;
  /** 1200px square: the creation photo alone, before any scrap is applied. */
  base: Buffer;
  /** Object silhouette of the creation photo, or null when it cannot be detected. */
  mask: Buffer | null;
}>;

type CompositeLayer = {
  input: Buffer;
  left: number;
  top: number;
  blend?: "over" | "multiply";
};

/**
 * Renders the deterministic 1200px square "art" band: the creation photo with
 * each component region dressed in its chosen scrap.
 */
export async function composeArt(
  request: ImageGenerationRequest,
  storage: ImageStorage,
): Promise<ComposedArt> {
  const [creationFile, ...scrapFiles] = await Promise.all([
    storage.get(request.creation.imageKey),
    ...request.assignments.map((assignment) =>
      storage.get(assignment.scrap.imageKey),
    ),
  ]);

  const objectMask = await detectObjectMask(creationFile.bytes, ART_SIZE);

  const base = await sharp(creationFile.bytes)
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
    const scrapFile = scrapFiles[index];
    if (!assignment || !scrapFile) {
      continue;
    }

    const rectangle = toPixels(assignment.component.region);
    if (rectangle.width < 4 || rectangle.height < 4) {
      continue;
    }

    const scrap = await sharp(scrapFile.bytes)
      .rotate()
      .resize(rectangle.width, rectangle.height, {
        fit: "cover",
        position: "centre",
      })
      .ensureAlpha()
      .png()
      .toBuffer();

    const patch = await maskedPatch(scrap, rectangle, 0.6, objectMask);
    const tint = await maskedPatch(scrap, rectangle, 0.5, objectMask);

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

    // A rectangular outline only makes sense when the scrap is a rectangle.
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

/** Encodes the final study as JPEG: the art square, with no extra band. */
export async function encodeStudy(art: Buffer): Promise<Buffer> {
  return sharp(art).jpeg({ quality: 92, mozjpeg: true }).toBuffer();
}

function toPixels(region: CreationRegion): {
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
  scrap: Buffer,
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

  return sharp(scrap).composite(layers).png().toBuffer();
}

function cornerRadius(rectangle: { width: number; height: number }): number {
  return Math.max(
    4,
    Math.round(Math.min(rectangle.width, rectangle.height) * 0.04),
  );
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
