import { NotFoundError } from "../domain/shared/errors.ts";
import type { Scrap } from "../domain/scrap/scrap.ts";
import type { ScrapRepository } from "../domain/scrap/scrap-repository.ts";
import type { User } from "../domain/user/user.ts";

export type GetScrapDeps = Readonly<{
  scraps: ScrapRepository;
}>;

export type GetScrapCommand = Readonly<{
  actor: User;
  scrapId: string;
}>;

export function getScrapUseCase(deps: GetScrapDeps) {
  return async (command: GetScrapCommand): Promise<Scrap> => {
    const scrap = await deps.scraps.findById(command.scrapId, command.actor.id);
    if (!scrap) {
      throw new NotFoundError("scrap.notFound", "Scrap not found.");
    }
    return scrap;
  };
}
