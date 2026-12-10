import type { Pattern } from "../domain/pattern/pattern.ts";
import type { PatternRepository } from "../domain/pattern/pattern-repository.ts";
import { NotFoundError } from "../domain/shared/errors.ts";
import type { User } from "../domain/user/user.ts";

export type GetPatternDeps = Readonly<{
  patterns: PatternRepository;
}>;

export type GetPatternCommand = Readonly<{
  actor: User;
  patternId: string;
}>;

export function getPatternUseCase(deps: GetPatternDeps) {
  return async (command: GetPatternCommand): Promise<Pattern> => {
    const pattern = await deps.patterns.findById(
      command.patternId,
      command.actor.id,
    );
    if (!pattern) {
      throw new NotFoundError("Pattern not found.");
    }
    return pattern;
  };
}
