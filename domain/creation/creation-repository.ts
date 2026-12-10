import type { Creation } from "./creation.ts";

export type CreationRepository = {
  create(creation: Creation): Promise<void>;
  listByUser(userId: string): Promise<readonly Creation[]>;
  findById(id: string, userId: string): Promise<Creation | null>;
};
