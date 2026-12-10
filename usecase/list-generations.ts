import type { Generation } from "../domain/generation/generation.ts";
import type { GenerationRepository } from "../domain/generation/generation-repository.ts";
import type { User } from "../domain/user/user.ts";

export type ListGenerationsDeps = Readonly<{
  generations: GenerationRepository;
}>;

export function listGenerationsUseCase(deps: ListGenerationsDeps) {
  return async (command: { actor: User }): Promise<readonly Generation[]> =>
    deps.generations.listByUser(command.actor.id);
}
