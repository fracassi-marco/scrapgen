import type { CreationRepository } from "../domain/creation/creation-repository.ts";
import type { GenerationRepository } from "../domain/generation/generation-repository.ts";
import { NotFoundError } from "../domain/shared/errors.ts";
import type { ImageStorage, Logger } from "../domain/shared/ports.ts";
import type { User } from "../domain/user/user.ts";
import { discardImage } from "./support/discard-image.ts";

export type DeleteCreationDeps = Readonly<{
  creations: CreationRepository;
  generations: GenerationRepository;
  storage: ImageStorage;
  logger: Logger;
}>;

export type DeleteCreationCommand = Readonly<{
  actor: User;
  creationId: string;
}>;

export function deleteCreationUseCase(deps: DeleteCreationDeps) {
  return async (command: DeleteCreationCommand): Promise<void> => {
    const creation = await deps.creations.findById(
      command.creationId,
      command.actor.id,
    );
    if (!creation) {
      throw new NotFoundError("creation.notFound", "Creation not found.");
    }

    await deps.creations.delete(creation.id, creation.userId);

    // Saved studies keep showing the photo they were made with.
    const stillShown = await deps.generations.isImageReferenced(
      creation.imageKey,
      creation.userId,
    );
    if (!stillShown) {
      await discardImage(deps.storage, creation.imageKey, deps.logger, {
        creationId: creation.id,
        userId: creation.userId,
      });
    }

    deps.logger.info(
      { creationId: creation.id, userId: creation.userId, imageKept: stillShown },
      "creation deleted",
    );
  };
}
