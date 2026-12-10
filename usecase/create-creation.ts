import type { Creation } from "../domain/creation/creation.ts";
import { createCreation as buildCreation } from "../domain/creation/creation.ts";
import type { CreationRepository } from "../domain/creation/creation-repository.ts";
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

export type CreateCreationDeps = Readonly<{
  creations: CreationRepository;
  storage: ImageStorage;
  ids: IdGenerator;
  clock: Clock;
  logger: Logger;
}>;

export type CreateCreationComponentCommand = Readonly<{
  name: string;
  region?: Readonly<{
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
}>;

export type CreateCreationCommand = Readonly<{
  actor: User;
  name: string;
  description: string;
  photo: ImageUpload;
  components: readonly CreateCreationComponentCommand[];
}>;

export function createCreationUseCase(deps: CreateCreationDeps) {
  return async (command: CreateCreationCommand): Promise<Creation> => {
    const imageKey = buildImageKey(
      "creations",
      command.actor.id,
      deps.ids.next(),
      command.photo.contentType,
    );

    const creation = buildCreation({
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
      await deps.creations.create(creation);
    } catch (error) {
      await discardImage(deps.storage, imageKey, deps.logger, {
        creationId: creation.id,
        userId: creation.userId,
      });
      throw error;
    }

    deps.logger.info(
      { creationId: creation.id, userId: creation.userId },
      "creation created",
    );

    return creation;
  };
}
