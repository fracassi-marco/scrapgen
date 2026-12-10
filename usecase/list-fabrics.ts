import type { Fabric } from "../domain/fabric/fabric.ts";
import type { FabricRepository } from "../domain/fabric/fabric-repository.ts";
import type { User } from "../domain/user/user.ts";

export type ListFabricsDeps = Readonly<{
  fabrics: FabricRepository;
}>;

export function listFabricsUseCase(deps: ListFabricsDeps) {
  return async (command: { actor: User }): Promise<readonly Fabric[]> =>
    deps.fabrics.listByUser(command.actor.id);
}
