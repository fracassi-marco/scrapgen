import type { User } from "../user/user.ts";

/**
 * Port to the authentication provider. `signUp` also starts a session for the
 * new user; `signIn` starts one on success. Emails are already normalized.
 */
export type AuthGateway = {
  /** Throws a ValidationError("auth.emailTaken") if the email is registered. */
  signUp(email: string, password: string): Promise<User>;
  /** Returns null on wrong credentials. */
  signIn(email: string, password: string): Promise<User | null>;
};
