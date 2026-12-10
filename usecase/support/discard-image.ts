import type { Logger, ImageStorage } from "../../domain/shared/ports.ts";

export async function discardImage(
  storage: ImageStorage,
  key: string,
  logger: Logger,
  context: Readonly<Record<string, unknown>>,
): Promise<void> {
  try {
    await storage.delete(key);
  } catch (error) {
    logger.warn({ ...context, error }, "failed to remove uploaded image");
  }
}
