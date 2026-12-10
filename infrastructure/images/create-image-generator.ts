import type { ImageGenerator } from "../../domain/generation/image-generator.ts";
import type { ImageStorage, Logger } from "../../domain/shared/ports.ts";
import type { AppEnv } from "../env.ts";
import { CloudflareFluxImageGenerator } from "./cloudflare-flux-image-generator.ts";

export function createImageGenerator(
  env: AppEnv,
  storage: ImageStorage,
  logger: Logger,
): ImageGenerator {
  const { accountId, apiToken } = env.cloudflareAi;

  if (!accountId || !apiToken) {
    logger.warn(
      {},
      "CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN are not set: image generation is disabled",
    );
    return {
      generate: () =>
        Promise.reject(
          new Error(
            "Image generation needs CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.",
          ),
        ),
    };
  }

  logger.info({ model: env.cloudflareAi.model }, "using Cloudflare Workers AI image generation");
  return new CloudflareFluxImageGenerator(env.cloudflareAi, { storage, logger });
}
