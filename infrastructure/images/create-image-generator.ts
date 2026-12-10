import type { ImageGenerator } from "../../domain/generation/image-generator.ts";
import type { ImageStorage, Logger } from "../../domain/shared/ports.ts";
import type { AppEnv } from "../env.ts";
import { CloudflareFluxImageGenerator } from "./cloudflare-flux-image-generator.ts";
import { SharpImageGenerator } from "./sharp-image-generator.ts";

export function createImageGenerator(
  env: AppEnv,
  storage: ImageStorage,
  logger: Logger,
): ImageGenerator {
  if (env.imageEngine === "cloudflare") {
    logger.info(
      {
        engine: env.imageEngine,
        model: env.cloudflareAi.model,
        strategy: env.cloudflareAi.strategy,
      },
      "using Cloudflare Workers AI image generation",
    );
    return new CloudflareFluxImageGenerator(env.cloudflareAi, {
      storage,
      logger,
    });
  }

  logger.info({ engine: env.imageEngine }, "using deterministic Sharp compositor");
  return new SharpImageGenerator(storage, logger);
}
