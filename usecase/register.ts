import type { AuthGateway } from "../domain/auth/auth-gateway.ts";
import {
  validateEmail,
  validatePassword,
} from "../domain/auth/credentials.ts";
import type { Logger } from "../domain/shared/ports.ts";
import type { User } from "../domain/user/user.ts";

export type RegisterDeps = Readonly<{
  auth: AuthGateway;
  logger: Logger;
}>;

export type RegisterCommand = Readonly<{
  email: string;
  password: string;
}>;

export function registerUseCase(deps: RegisterDeps) {
  return async (command: RegisterCommand): Promise<User> => {
    const email = validateEmail(command.email);
    validatePassword(command.password);

    const user = await deps.auth.signUp(email, command.password);

    deps.logger.info({ userId: user.id }, "user registered");
    return user;
  };
}
