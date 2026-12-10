import type { Creation } from "../domain/creation/creation.ts";
import type { CreationRepository } from "../domain/creation/creation-repository.ts";
import { NotFoundError } from "../domain/shared/errors.ts";
import type { User } from "../domain/user/user.ts";

export type GetCreationDeps = Readonly<{
  creations: CreationRepository;
}>;

export type GetCreationCommand = Readonly<{
  actor: User;
  creationId: string;
}>;

export function getCreationUseCase(deps: GetCreationDeps) {
  return async (command: GetCreationCommand): Promise<Creation> => {
    const creation = await deps.creations.findById(
      command.creationId,
      command.actor.id,
    );
    if (!creation) {
      throw new NotFoundError("creation.notFound", "Creation not found.");
    }
    return creation;
  };
}
