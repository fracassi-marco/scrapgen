import type { Pattern } from "./pattern.ts";

export type PatternRepository = {
  create(pattern: Pattern): Promise<void>;
  listByUser(userId: string): Promise<readonly Pattern[]>;
  findById(id: string, userId: string): Promise<Pattern | null>;
};
