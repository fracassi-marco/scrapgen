import type { Creation } from "../domain/creation/creation.ts";
import type { CreationRepository } from "../domain/creation/creation-repository.ts";
import type { User } from "../domain/user/user.ts";

export type ListCreationsDeps = Readonly<{
  creations: CreationRepository;
}>;

export function listCreationsUseCase(deps: ListCreationsDeps) {
  return async (command: { actor: User }): Promise<readonly Creation[]> =>
    deps.creations.listByUser(command.actor.id);
}
