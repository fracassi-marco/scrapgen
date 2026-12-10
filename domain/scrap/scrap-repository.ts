import type { Scrap } from "./scrap.ts";

export type ScrapRepository = {
  create(scrap: Scrap): Promise<void>;
  listByUser(userId: string): Promise<readonly Scrap[]>;
  findByIds(
    ids: readonly string[],
    userId: string,
  ): Promise<readonly Scrap[]>;
};
