import type { Generation } from "../domain/generation/generation.ts";
import type { GenerationRepository } from "../domain/generation/generation-repository.ts";
import { NotFoundError } from "../domain/shared/errors.ts";
import type { User } from "../domain/user/user.ts";

export type GetGenerationDeps = Readonly<{
  generations: GenerationRepository;
}>;

export type GetGenerationCommand = Readonly<{
  actor: User;
  generationId: string;
}>;

export function getGenerationUseCase(deps: GetGenerationDeps) {
  return async (command: GetGenerationCommand): Promise<Generation> => {
    const generation = await deps.generations.findById(
      command.generationId,
      command.actor.id,
    );
    if (!generation) {
      throw new NotFoundError("generation.notFound", "Generation not found.");
    }
    return generation;
  };
}
