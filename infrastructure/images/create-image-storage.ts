import type { ImageStorage, Logger } from "../../domain/shared/ports.ts";
import { readEnv } from "../env.ts";
import { LocalImageStorage } from "./local-image-storage.ts";
import { S3ImageStorage } from "./s3-image-storage.ts";

export function createImageStorage(logger: Logger): ImageStorage {
  const env = readEnv();

  if (env.s3.bucket) {
    logger.info(
      {
        bucket: env.s3.bucket,
        endpoint: env.s3.endpoint || "aws",
      },
      "using S3 image storage",
    );
    return new S3ImageStorage(env.s3);
  }

  logger.info(
    { directory: env.storageDir },
    "S3 is not configured, using local image storage",
  );
  return new LocalImageStorage(env.storageDir);
}
