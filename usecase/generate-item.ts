import type { ScrapRepository } from "../domain/scrap/scrap-repository.ts";
import type {
  ScrapSelection,
  Generation,
} from "../domain/generation/generation.ts";
import {
  createGeneration,
  planGeneration,
} from "../domain/generation/generation.ts";
import type { GenerationRepository } from "../domain/generation/generation-repository.ts";
import type { ImageGenerator } from "../domain/generation/image-generator.ts";
import type { CreationRepository } from "../domain/creation/creation-repository.ts";
import { NotFoundError } from "../domain/shared/errors.ts";
import { buildImageKey, extensionForImage } from "../domain/shared/image-key.ts";
import type {
  Clock,
  IdGenerator,
  ImageStorage,
  Logger,
} from "../domain/shared/ports.ts";
import type { User } from "../domain/user/user.ts";
import { discardImage } from "./support/discard-image.ts";

export type GenerateItemDeps = Readonly<{
  creations: CreationRepository;
  scraps: ScrapRepository;
  generations: GenerationRepository;
  generator: ImageGenerator;
  storage: ImageStorage;
  ids: IdGenerator;
  clock: Clock;
  logger: Logger;
}>;

export type GenerateItemCommand = Readonly<{
  actor: User;
  creationId: string;
  selections: readonly ScrapSelection[];
  title?: string;
}>;

export function generateItemUseCase(deps: GenerateItemDeps) {
  return async (command: GenerateItemCommand): Promise<Generation> => {
    const creation = await deps.creations.findById(
      command.creationId,
      command.actor.id,
    );
    if (!creation) {
      throw new NotFoundError("creation.notFound", "Creation not found.");
    }

    const scrapIds = [
      ...new Set(command.selections.map((selection) => selection.scrapId)),
    ];
    const scraps = await deps.scraps.findByIds(scrapIds, command.actor.id);
    const assignments = planGeneration({
      creation,
      scraps,
      selections: command.selections,
    });

    let image: Awaited<ReturnType<ImageGenerator["generate"]>>;
    try {
      image = await deps.generator.generate({ creation, assignments });
    } catch (error) {
      deps.logger.error(
        { creationId: creation.id, userId: command.actor.id, error },
        "item generation failed",
      );
      throw error;
    }

    const generationId = deps.ids.next();
    const imageKey = buildImageKey(
      "generations",
      command.actor.id,
      deps.ids.next(),
      image.contentType,
    );

    await deps.storage.put(imageKey, {
      bytes: image.bytes,
      contentType: image.contentType,
      filename: `${generationId}.${extensionForImage(image.contentType)}`,
      size: image.bytes.byteLength,
    });

    let generation: Generation;
    try {
      generation = createGeneration({
        id: generationId,
        userId: command.actor.id,
        creation,
        imageKey,
        assignments,
        title: command.title,
        createdAt: deps.clock.now(),
      });
      await deps.generations.create(generation);
    } catch (error) {
      await discardImage(deps.storage, imageKey, deps.logger, {
        creationId: creation.id,
        userId: command.actor.id,
      });
      throw error;
    }

    deps.logger.info(
      {
        generationId: generation.id,
        creationId: creation.id,
        userId: command.actor.id,
      },
      "item generated",
    );

    return generation;
  };
}
