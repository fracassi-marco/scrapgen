import { ValidationError } from "./errors.ts";

const IMAGE_EXTENSIONS: Readonly<Record<string, string>> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type ImageFolder = "scraps" | "creations" | "generations";

export function extensionForImage(contentType: string): string {
  const extension = IMAGE_EXTENSIONS[contentType];
  if (!extension) {
    throw new ValidationError(
      "image.unsupportedType",
      "Unsupported image type. Use a JPEG, PNG or WebP file.",
    );
  }
  return extension;
}

export function buildImageKey(
  folder: ImageFolder,
  userId: string,
  fileId: string,
  contentType: string,
): string {
  if (!/^[A-Za-z0-9_-]+$/.test(userId)) {
    throw new ValidationError("image.invalidOwner", "Invalid owner id.");
  }
  if (!/^[A-Za-z0-9_-]+$/.test(fileId)) {
    throw new ValidationError("image.invalidFileId", "Invalid file id.");
  }
  return `${folder}/${userId}/${fileId}.${extensionForImage(contentType)}`;
}

export function isSafeImageKey(key: string): boolean {
  if (key.length === 0 || key.length > 512) {
    return false;
  }
  return key
    .split("/")
    .every((segment) => /^[A-Za-z0-9._-]+$/.test(segment) && segment !== "..");
}
