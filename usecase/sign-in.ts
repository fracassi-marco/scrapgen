import type { Authenticator } from "../domain/auth/authenticator.ts";
import type { Logger } from "../domain/shared/ports.ts";
import type { User } from "../domain/user/user.ts";

export type SignInDeps = Readonly<{
  authenticator: Authenticator;
  logger: Logger;
}>;

export type SignInCommand = Readonly<{
  username: string;
  password: string;
}>;

export function signInUseCase(deps: SignInDeps) {
  return async (command: SignInCommand): Promise<User | null> => {
    const user = await deps.authenticator.verify(
      command.username.trim(),
      command.password,
    );

    if (!user) {
      deps.logger.warn(
        { reason: "invalid_credentials" },
        "sign-in rejected",
      );
      return null;
    }

    deps.logger.info({ userId: user.id }, "user signed in");
    return user;
  };
}
