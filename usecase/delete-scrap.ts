import { NotFoundError } from "../domain/shared/errors.ts";
import type { GenerationRepository } from "../domain/generation/generation-repository.ts";
import type { ImageStorage, Logger } from "../domain/shared/ports.ts";
import type { ScrapRepository } from "../domain/scrap/scrap-repository.ts";
import type { User } from "../domain/user/user.ts";
import { discardImage } from "./support/discard-image.ts";

export type DeleteScrapDeps = Readonly<{
  scraps: ScrapRepository;
  generations: GenerationRepository;
  storage: ImageStorage;
  logger: Logger;
}>;

export type DeleteScrapCommand = Readonly<{
  actor: User;
  scrapId: string;
}>;

export function deleteScrapUseCase(deps: DeleteScrapDeps) {
  return async (command: DeleteScrapCommand): Promise<void> => {
    const scrap = await deps.scraps.findById(command.scrapId, command.actor.id);
    if (!scrap) {
      throw new NotFoundError("scrap.notFound", "Scrap not found.");
    }

    await deps.scraps.delete(scrap.id, scrap.userId);

    // Saved studies keep showing the photo they were made with.
    const stillShown = await deps.generations.isImageReferenced(
      scrap.imageKey,
      scrap.userId,
    );
    if (!stillShown) {
      await discardImage(deps.storage, scrap.imageKey, deps.logger, {
        scrapId: scrap.id,
        userId: scrap.userId,
      });
    }

    deps.logger.info(
      { scrapId: scrap.id, userId: scrap.userId, imageKept: stillShown },
      "scrap deleted",
    );
  };
}
