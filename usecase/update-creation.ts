import type { Creation, MaterialUnit } from "../domain/creation/creation.ts";
import { updateCreation } from "../domain/creation/creation.ts";
import type { CreationRepository } from "../domain/creation/creation-repository.ts";
import { NotFoundError } from "../domain/shared/errors.ts";
import type { IdGenerator, Logger } from "../domain/shared/ports.ts";
import type { User } from "../domain/user/user.ts";

export type UpdateCreationDeps = Readonly<{
  creations: CreationRepository;
  ids: IdGenerator;
  logger: Logger;
}>;

type MaterialCommand = Readonly<{
  name: string;
  quantity: number;
  unit: MaterialUnit;
}>;

type ComponentCommand = Readonly<{
  name: string;
  location?: string;
}>;

export type UpdateCreationCommand = Readonly<{
  actor: User;
  creationId: string;
  name: string;
  description: string;
  components: readonly ComponentCommand[];
  materials: readonly MaterialCommand[];
}>;

export function updateCreationUseCase(deps: UpdateCreationDeps) {
  return async (command: UpdateCreationCommand): Promise<Creation> => {
    const current = await deps.creations.findById(
      command.creationId,
      command.actor.id,
    );
    if (!current) {
      throw new NotFoundError("creation.notFound", "Creation not found.");
    }

    const creation = updateCreation(current, {
      name: command.name,
      description: command.description,
      components: command.components.map((component) => ({
        id: deps.ids.next(),
        ...component,
      })),
      materials: command.materials.map((material) => ({
        id: deps.ids.next(),
        ...material,
      })),
    });
    await deps.creations.update(creation);

    deps.logger.info(
      { creationId: creation.id, userId: creation.userId },
      "creation updated",
    );
    return creation;
  };
}
