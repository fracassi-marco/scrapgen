import type {
  ImageGenerationRequest,
  ImageGenerator,
} from "../../domain/generation/image-generator.ts";
import type {
  GeneratedImage,
  ImageStorage,
  Logger,
} from "../../domain/shared/ports.ts";
import { composeArt, composeStudy } from "./compose-art.ts";

/**
 * Deterministic, offline compositor. It is the default engine and the fallback
 * for the optional AI refinement: no network, no API key, same output for the
 * same input.
 */
export class SharpImageGenerator implements ImageGenerator {
  private readonly storage: ImageStorage;
  private readonly logger: Logger;

  constructor(storage: ImageStorage, logger: Logger) {
    this.storage = storage;
    this.logger = logger;
  }

  async generate(request: ImageGenerationRequest): Promise<GeneratedImage> {
    const { art } = await composeArt(request, this.storage);
    const output = await composeStudy(
      art,
      request,
      this.storage,
      this.logger,
    );

    return { bytes: new Uint8Array(output), contentType: "image/jpeg" };
  }
}
