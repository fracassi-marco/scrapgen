import type { Generation } from "./generation.ts";

export type GenerationRepository = {
  create(generation: Generation): Promise<void>;
  listByUser(userId: string): Promise<readonly Generation[]>;
  findById(id: string, userId: string): Promise<Generation | null>;
  /**
   * Whether a stored scrap or creation photo is still shown by a saved study.
   * Studies keep a snapshot of the photos they used, so those files must
   * outlive the scrap or creation they came from.
   */
  isImageReferenced(imageKey: string, userId: string): Promise<boolean>;
};
