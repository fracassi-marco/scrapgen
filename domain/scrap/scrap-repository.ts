import type { Scrap } from "./scrap.ts";

export type ScrapRepository = {
  create(scrap: Scrap): Promise<void>;
  update(scrap: Scrap): Promise<void>;
  delete(id: string, userId: string): Promise<void>;
  findById(id: string, userId: string): Promise<Scrap | null>;
  listByUser(userId: string): Promise<readonly Scrap[]>;
  findByIds(
    ids: readonly string[],
    userId: string,
  ): Promise<readonly Scrap[]>;
};
