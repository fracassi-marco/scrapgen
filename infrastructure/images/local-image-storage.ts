import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { isSafeImageKey } from "../../domain/shared/image-key.ts";
import type { ImageStorage, ImageUpload, StoredImage } from "../../domain/shared/ports.ts";

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export class LocalImageStorage implements ImageStorage {
  private readonly root: string;

  constructor(directory: string) {
    this.root = path.resolve(
      /* turbopackIgnore: true */ process.cwd(),
      directory,
    );
  }

  async put(key: string, image: ImageUpload): Promise<void> {
    const filePath = this.resolve(key);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, image.bytes);
  }

  async get(key: string): Promise<StoredImage> {
    const filePath = this.resolve(key);
    const bytes = await readFile(filePath);
    return {
      bytes: new Uint8Array(bytes),
      contentType: contentTypeForKey(key),
    };
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolve(key), { force: true });
  }

  private resolve(key: string): string {
    if (!isSafeImageKey(key)) {
      throw new Error("Invalid image key.");
    }
    const filePath = path.resolve(this.root, key);
    if (
      filePath !== this.root &&
      !filePath.startsWith(this.root + path.sep)
    ) {
      throw new Error("Image key escapes the storage directory.");
    }
    return filePath;
  }
}

function contentTypeForKey(key: string): string {
  const extension = key.split(".").pop()?.toLowerCase() ?? "";
  return CONTENT_TYPES[extension] ?? "application/octet-stream";
}
