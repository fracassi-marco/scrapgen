import sharp from "sharp";
import type { z } from "zod";

import { ValidationError } from "../../domain/shared/errors.ts";

export type ImageKind = "scrap" | "creation";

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

/**
 * Zod messages in the form schemas are domain error codes; the first failing
 * issue becomes a translatable ValidationError.
 */
export function firstIssueError(result: {
  success: false;
  error: z.ZodError;
}): ValidationError {
  const issue = result.error.issues[0];
  const code = issue?.message;
  if (!issue || !isFormErrorCode(code)) {
    return new ValidationError("form.invalid", "Please check the form.");
  }
  const max = "maximum" in issue ? Number(issue.maximum) : null;
  return new ValidationError(
    code,
    code,
    max !== null && Number.isFinite(max) ? { max } : {},
  );
}

const FORM_ERROR_CODES = [
  "scrap.nameRequired",
  "scrap.nameTooLong",
  "scrap.colorTooLong",
  "creation.nameRequired",
  "creation.nameTooLong",
  "form.descriptionTooLong",
] as const;

type FormErrorCode = (typeof FORM_ERROR_CODES)[number];

function isFormErrorCode(value: string | undefined): value is FormErrorCode {
  return (FORM_ERROR_CODES as readonly string[]).includes(value ?? "");
}

export async function readImageField(
  formData: FormData,
  field: string,
  kind: ImageKind,
): Promise<{
  bytes: Uint8Array;
  contentType: string;
  filename: string;
  size: number;
}> {
  const value = formData.get(field);

  if (!(value instanceof File) || value.size === 0) {
    throw new ValidationError(
      `image.required.${kind}`,
      `Choose a photo for the ${kind}.`,
    );
  }
  if (value.size > MAX_IMAGE_BYTES) {
    throw new ValidationError(
      `image.tooLarge.${kind}`,
      `The ${kind} photo must be smaller than 8 MB.`,
      { maxMb: MAX_IMAGE_BYTES / (1024 * 1024) },
    );
  }
  if (!ALLOWED_IMAGE_TYPES.has(value.type)) {
    throw new ValidationError(
      "image.badType",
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
    throw new ValidationError(
      `image.invalid.${kind}`,
      `The ${kind} photo is not a valid image.`,
    );
  }

  return {
    bytes,
    contentType: value.type,
    filename: value.name,
    size: value.size,
  };
}
