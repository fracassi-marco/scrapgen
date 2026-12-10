import type { FabricRepository } from "../domain/fabric/fabric-repository.ts";
import type {
  FabricSelection,
  Generation,
} from "../domain/generation/generation.ts";
import {
  createGeneration,
  planGeneration,
} from "../domain/generation/generation.ts";
import type { GenerationRepository } from "../domain/generation/generation-repository.ts";
import type { ImageGenerator } from "../domain/generation/image-generator.ts";
import type { PatternRepository } from "../domain/pattern/pattern-repository.ts";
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
  patterns: PatternRepository;
  fabrics: FabricRepository;
  generations: GenerationRepository;
  generator: ImageGenerator;
  storage: ImageStorage;
  ids: IdGenerator;
  clock: Clock;
  logger: Logger;
}>;

export type GenerateItemCommand = Readonly<{
  actor: User;
  patternId: string;
  selections: readonly FabricSelection[];
}>;

export function generateItemUseCase(deps: GenerateItemDeps) {
  return async (command: GenerateItemCommand): Promise<Generation> => {
    const pattern = await deps.patterns.findById(
      command.patternId,
      command.actor.id,
    );
    if (!pattern) {
      throw new NotFoundError("Pattern not found.");
    }

    const fabricIds = [
      ...new Set(command.selections.map((selection) => selection.fabricId)),
    ];
    const fabrics = await deps.fabrics.findByIds(fabricIds, command.actor.id);
    const assignments = planGeneration({
      pattern,
      fabrics,
      selections: command.selections,
    });

    let image: Awaited<ReturnType<ImageGenerator["generate"]>>;
    try {
      image = await deps.generator.generate({ pattern, assignments });
    } catch (error) {
      deps.logger.error(
        { patternId: pattern.id, userId: command.actor.id, error },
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
        pattern,
        imageKey,
        assignments,
        createdAt: deps.clock.now(),
      });
      await deps.generations.create(generation);
    } catch (error) {
      await discardImage(deps.storage, imageKey, deps.logger, {
        patternId: pattern.id,
        userId: command.actor.id,
      });
      throw error;
    }

    deps.logger.info(
      {
        generationId: generation.id,
        patternId: pattern.id,
        userId: command.actor.id,
      },
      "item generated",
    );

    return generation;
  };
}
