import { createHash, timingSafeEqual } from "node:crypto";

import type { Authenticator } from "../../domain/auth/authenticator.ts";
import type { User } from "../../domain/user/user.ts";

export type MockAuthConfig = Readonly<{
  username: string;
  password: string;
  userId: string;
}>;

export class MockAuthenticator implements Authenticator {
  private readonly config: MockAuthConfig;

  constructor(config: MockAuthConfig) {
    this.config = config;
  }

  async verify(username: string, password: string): Promise<User | null> {
    const validUsername = safeEqual(username, this.config.username);
    const validPassword = safeEqual(password, this.config.password);

    if (!validUsername || !validPassword) {
      return null;
    }

    return { id: this.config.userId, username: this.config.username };
  }
}

function safeEqual(left: string, right: string): boolean {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}
