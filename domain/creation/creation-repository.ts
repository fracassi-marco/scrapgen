import type { Creation } from "./creation.ts";

export type CreationRepository = {
  create(creation: Creation): Promise<void>;
  update(creation: Creation): Promise<void>;
  delete(id: string, userId: string): Promise<void>;
  listByUser(userId: string): Promise<readonly Creation[]>;
  findById(id: string, userId: string): Promise<Creation | null>;
};
