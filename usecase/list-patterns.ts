import type { Pattern } from "../domain/pattern/pattern.ts";
import type { PatternRepository } from "../domain/pattern/pattern-repository.ts";
import type { User } from "../domain/user/user.ts";

export type ListPatternsDeps = Readonly<{
  patterns: PatternRepository;
}>;

export function listPatternsUseCase(deps: ListPatternsDeps) {
  return async (command: { actor: User }): Promise<readonly Pattern[]> =>
    deps.patterns.listByUser(command.actor.id);
}
