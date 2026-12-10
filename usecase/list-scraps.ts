import type { Scrap } from "../domain/scrap/scrap.ts";
import type { ScrapRepository } from "../domain/scrap/scrap-repository.ts";
import type { User } from "../domain/user/user.ts";

export type ListScrapsDeps = Readonly<{
  scraps: ScrapRepository;
}>;

export function listScrapsUseCase(deps: ListScrapsDeps) {
  return async (command: { actor: User }): Promise<readonly Scrap[]> =>
    deps.scraps.listByUser(command.actor.id);
}
