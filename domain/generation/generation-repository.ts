import type { Generation } from "./generation.ts";

export type GenerationRepository = {
  create(generation: Generation): Promise<void>;
  listByUser(userId: string): Promise<readonly Generation[]>;
  findById(id: string, userId: string): Promise<Generation | null>;
};
