import type { AuthGateway } from "../domain/auth/auth-gateway.ts";
import { normalizeEmail } from "../domain/auth/credentials.ts";
import type { Logger } from "../domain/shared/ports.ts";
import type { User } from "../domain/user/user.ts";

export type SignInDeps = Readonly<{
  auth: AuthGateway;
  logger: Logger;
}>;

export type SignInCommand = Readonly<{
  email: string;
  password: string;
}>;

export function signInUseCase(deps: SignInDeps) {
  return async (command: SignInCommand): Promise<User | null> => {
    const user = await deps.auth.signIn(
      normalizeEmail(command.email),
      command.password,
    );

    if (!user) {
      deps.logger.warn({ reason: "invalid_credentials" }, "sign-in rejected");
      return null;
    }

    deps.logger.info({ userId: user.id }, "user signed in");
    return user;
  };
}
