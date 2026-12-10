import type { Fabric } from "./fabric.ts";

export type FabricRepository = {
  create(fabric: Fabric): Promise<void>;
  listByUser(userId: string): Promise<readonly Fabric[]>;
  findByIds(
    ids: readonly string[],
    userId: string,
  ): Promise<readonly Fabric[]>;
};
