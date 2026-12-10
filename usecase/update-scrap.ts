import { NotFoundError } from "../domain/shared/errors.ts";
import type { Logger } from "../domain/shared/ports.ts";
import type { Scrap, ScrapStatus } from "../domain/scrap/scrap.ts";
import { updateScrap } from "../domain/scrap/scrap.ts";
import type { ScrapRepository } from "../domain/scrap/scrap-repository.ts";
import type { User } from "../domain/user/user.ts";

export type UpdateScrapDeps = Readonly<{
  scraps: ScrapRepository;
  logger: Logger;
}>;

export type UpdateScrapCommand = Readonly<{
  actor: User;
  scrapId: string;
  name: string;
  description: string;
  color: string;
  status: ScrapStatus;
}>;

export function updateScrapUseCase(deps: UpdateScrapDeps) {
  return async (command: UpdateScrapCommand): Promise<Scrap> => {
    const current = await deps.scraps.findById(command.scrapId, command.actor.id);
    if (!current) {
      throw new NotFoundError("scrap.notFound", "Scrap not found.");
    }

    const scrap = updateScrap(current, {
      name: command.name,
      description: command.description,
      color: command.color,
      status: command.status,
    });
    await deps.scraps.update(scrap);

    deps.logger.info(
      { scrapId: scrap.id, userId: scrap.userId, status: scrap.status },
      "scrap updated",
    );
    return scrap;
  };
}
