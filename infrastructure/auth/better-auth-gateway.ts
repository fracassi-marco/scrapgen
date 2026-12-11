import { APIError } from "better-auth/api";

import type { AuthGateway } from "../../domain/auth/auth-gateway.ts";
import { ValidationError } from "../../domain/shared/errors.ts";
import { displayName, type User } from "../../domain/user/user.ts";
import { getAuth } from "./auth.ts";

const EMAIL_TAKEN_CODES: ReadonlySet<string> = new Set([
  "USER_ALREADY_EXISTS",
  "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
]);

export class BetterAuthGateway implements AuthGateway {
  async signUp(email: string, password: string): Promise<User> {
    try {
      const { user } = await getAuth().api.signUpEmail({
        body: {
          name: displayName({ id: "", email }),
          email,
          password,
        },
      });
      return { id: user.id, email: user.email };
    } catch (error) {
      if (error instanceof APIError && EMAIL_TAKEN_CODES.has(errorCode(error))) {
        throw new ValidationError(
          "auth.emailTaken",
          "This email is already registered.",
        );
      }
      throw error;
    }
  }

  async signIn(email: string, password: string): Promise<User | null> {
    try {
      const { user } = await getAuth().api.signInEmail({
        body: { email, password },
      });
      return { id: user.id, email: user.email };
    } catch (error) {
      if (error instanceof APIError && error.statusCode < 500) {
        return null;
      }
      throw error;
    }
  }
}

function errorCode(error: APIError): string {
  const body: unknown = error.body;
  if (typeof body !== "object" || body === null || !("code" in body)) {
    return "";
  }
  return typeof body.code === "string" ? body.code : "";
}
