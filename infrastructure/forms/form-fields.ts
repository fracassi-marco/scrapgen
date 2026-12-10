import sharp from "sharp";
import type { z } from "zod";

import { ValidationError } from "../../domain/shared/errors.ts";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function readString(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

export function readStrings(formData: FormData, field: string): string[] {
  return formData
    .getAll(field)
    .map((value) => (typeof value === "string" ? value : ""));
}

export function firstIssue(result: {
  success: false;
  error: z.ZodError;
}): string {
  return result.error.issues[0]?.message ?? "Please check the form.";
}

export async function readImageField(
  formData: FormData,
  field: string,
  label: string,
): Promise<{
  bytes: Uint8Array;
  contentType: string;
  filename: string;
  size: number;
}> {
  const value = formData.get(field);

  if (!(value instanceof File) || value.size === 0) {
    throw new ValidationError(`Choose a photo for the ${label}.`);
  }
  if (value.size > MAX_IMAGE_BYTES) {
    throw new ValidationError(
      `The ${label} photo must be smaller than 8 MB.`,
    );
  }
  if (!ALLOWED_IMAGE_TYPES.has(value.type)) {
    throw new ValidationError(
      "The photo must be a JPEG, PNG or WebP image.",
    );
  }

  const bytes = new Uint8Array(await value.arrayBuffer());

  try {
    const metadata = await sharp(Buffer.from(bytes)).metadata();
    if (!metadata.width || !metadata.height) {
      throw new Error("missing dimensions");
    }
  } catch {
    throw new ValidationError(`The ${label} photo is not a valid image.`);
  }

  return {
    bytes,
    contentType: value.type,
    filename: value.name,
    size: value.size,
  };
}
