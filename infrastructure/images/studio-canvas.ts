import sharp from "sharp";

import type { ImageStorage } from "../../domain/shared/ports.ts";
import { detectObjectMask } from "./object-mask.ts";

export const ART_SIZE = 1200;

export type StudioCanvas = Readonly<{
  /** 1200px square: the creation photo alone, centred on the studio canvas. */
  base: Buffer;
  /** Object silhouette of the creation photo, or null when it cannot be detected. */
  mask: Buffer | null;
}>;

/** Puts the creation photo on the 1200px studio canvas and finds its silhouette. */
export async function prepareStudioCanvas(
  imageKey: string,
  storage: ImageStorage,
): Promise<StudioCanvas> {
  const file = await storage.get(imageKey);
  const objectMask = await detectObjectMask(file.bytes, ART_SIZE);

  const base = await sharp(file.bytes)
    .rotate()
    .resize(ART_SIZE, ART_SIZE, {
      fit: "contain",
      background: "#f2ece2",
    })
    .png()
    .toBuffer();

  return { base, mask: objectMask?.png ?? null };
}

/** Encodes the final study as JPEG. */
export async function encodeStudy(art: Buffer): Promise<Buffer> {
  return sharp(art).jpeg({ quality: 92, mozjpeg: true }).toBuffer();
}
