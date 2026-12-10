import type { Fabric } from "../domain/fabric/fabric.ts";
import { createFabric as buildFabric } from "../domain/fabric/fabric.ts";
import type { FabricRepository } from "../domain/fabric/fabric-repository.ts";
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

export type CreateFabricDeps = Readonly<{
  fabrics: FabricRepository;
  storage: ImageStorage;
  ids: IdGenerator;
  clock: Clock;
  logger: Logger;
}>;

export type CreateFabricCommand = Readonly<{
  actor: User;
  name: string;
  description: string;
  color: string;
  photo: ImageUpload;
}>;

export function createFabricUseCase(deps: CreateFabricDeps) {
  return async (command: CreateFabricCommand): Promise<Fabric> => {
    const imageKey = buildImageKey(
      "fabrics",
      command.actor.id,
      deps.ids.next(),
      command.photo.contentType,
    );

    const fabric = buildFabric({
      id: deps.ids.next(),
      userId: command.actor.id,
      name: command.name,
      description: command.description,
      color: command.color,
      imageKey,
      createdAt: deps.clock.now(),
    });

    await deps.storage.put(imageKey, command.photo);

    try {
      await deps.fabrics.create(fabric);
    } catch (error) {
      await discardImage(deps.storage, imageKey, deps.logger, {
        fabricId: fabric.id,
        userId: fabric.userId,
      });
      throw error;
    }

    deps.logger.info(
      { fabricId: fabric.id, userId: fabric.userId },
      "fabric created",
    );

    return fabric;
  };
}
