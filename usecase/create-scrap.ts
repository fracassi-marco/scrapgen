import type { Scrap, ScrapStatus } from "../domain/scrap/scrap.ts";
import { createScrap as buildScrap } from "../domain/scrap/scrap.ts";
import type { ScrapRepository } from "../domain/scrap/scrap-repository.ts";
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

export type CreateScrapDeps = Readonly<{
  scraps: ScrapRepository;
  storage: ImageStorage;
  ids: IdGenerator;
  clock: Clock;
  logger: Logger;
}>;

export type CreateScrapCommand = Readonly<{
  actor: User;
  name: string;
  description: string;
  color: string;
  status?: ScrapStatus;
  photo: ImageUpload;
}>;

export function createScrapUseCase(deps: CreateScrapDeps) {
  return async (command: CreateScrapCommand): Promise<Scrap> => {
    const imageKey = buildImageKey(
      "scraps",
      command.actor.id,
      deps.ids.next(),
      command.photo.contentType,
    );

    const scrap = buildScrap({
      id: deps.ids.next(),
      userId: command.actor.id,
      name: command.name,
      description: command.description,
      color: command.color,
      ...(command.status ? { status: command.status } : {}),
      imageKey,
      createdAt: deps.clock.now(),
    });

    await deps.storage.put(imageKey, command.photo);

    try {
      await deps.scraps.create(scrap);
    } catch (error) {
      await discardImage(deps.storage, imageKey, deps.logger, {
        scrapId: scrap.id,
        userId: scrap.userId,
      });
      throw error;
    }

    deps.logger.info(
      { scrapId: scrap.id, userId: scrap.userId },
      "scrap created",
    );

    return scrap;
  };
}
