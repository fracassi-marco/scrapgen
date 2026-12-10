import type { Pattern } from "../domain/pattern/pattern.ts";
import { createPattern as buildPattern } from "../domain/pattern/pattern.ts";
import type { PatternRepository } from "../domain/pattern/pattern-repository.ts";
import { buildImageKey } from "../domain/shared/image-key.ts";
import type {
  Clock,
  IdGenerator,
  ImageStorage,
  ImageUpload,
  Logger,
} from "../domain/shared/ports.ts";
import type { User } from "../domain/user/user.ts";
import { discardImage } from "./support/discard-image.ts";

export type CreatePatternDeps = Readonly<{
  patterns: PatternRepository;
  storage: ImageStorage;
  ids: IdGenerator;
  clock: Clock;
  logger: Logger;
}>;

export type CreatePatternComponentCommand = Readonly<{
  name: string;
  region?: Readonly<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
}>;

export type CreatePatternCommand = Readonly<{
  actor: User;
  name: string;
  description: string;
  photo: ImageUpload;
  components: readonly CreatePatternComponentCommand[];
}>;

export function createPatternUseCase(deps: CreatePatternDeps) {
  return async (command: CreatePatternCommand): Promise<Pattern> => {
    const imageKey = buildImageKey(
      "patterns",
      command.actor.id,
      deps.ids.next(),
      command.photo.contentType,
    );

    const pattern = buildPattern({
      id: deps.ids.next(),
      userId: command.actor.id,
      name: command.name,
      description: command.description,
      imageKey,
      components: command.components.map((component) => ({
        id: deps.ids.next(),
        name: component.name,
        ...(component.region ? { region: component.region } : {}),
      })),
      createdAt: deps.clock.now(),
    });

    await deps.storage.put(imageKey, command.photo);

    try {
      await deps.patterns.create(pattern);
    } catch (error) {
      await discardImage(deps.storage, imageKey, deps.logger, {
        patternId: pattern.id,
        userId: pattern.userId,
      });
      throw error;
    }

    deps.logger.info(
      { patternId: pattern.id, userId: pattern.userId },
      "pattern created",
    );

    return pattern;
  };
}
