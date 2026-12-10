import type { User } from "../user/user.ts";

export type Authenticator = {
  verify(username: string, password: string): Promise<User | null>;
};
