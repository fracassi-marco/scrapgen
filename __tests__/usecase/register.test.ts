import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { ValidationError } from "../../domain/shared/errors.ts";
import { registerUseCase } from "../../usecase/register.ts";
import { FakeAuthGateway, RecordingLogger } from "../support/fakes.ts";

function rejectsWith(code: string) {
  return (error: unknown) =>
    error instanceof ValidationError && error.code === code;
}

describe("registerUseCase", () => {
  let auth: FakeAuthGateway;
  let logger: RecordingLogger;

  beforeEach(() => {
    auth = new FakeAuthGateway();
    logger = new RecordingLogger();
  });

  it("creates the account with a normalized email and returns the user", async () => {
    const created = await registerUseCase({ auth, logger })({
      email: " Dony@Example.com ",
      password: "correct-horse",
    });

    assert.deepEqual(created, { id: "id-1", email: "dony@example.com" });
    assert.deepEqual(logger.messages("info"), ["user registered"]);
    assert.equal(logger.entries[0]?.context.userId, "id-1");
    assert.equal("password" in (logger.entries[0]?.context ?? {}), false);
    assert.equal("email" in (logger.entries[0]?.context ?? {}), false);
  });

  it("rejects an email that is already registered", async () => {
    const useCase = registerUseCase({ auth, logger });
    await useCase({ email: "dony@example.com", password: "correct-horse" });

    await assert.rejects(
      () => useCase({ email: "DONY@example.com", password: "another-pass" }),
      rejectsWith("auth.emailTaken"),
    );
    assert.equal(auth.accounts.length, 1);
  });

  it("rejects an invalid email without calling the provider", async () => {
    await assert.rejects(
      () => registerUseCase({ auth, logger })({ email: "not-an-email", password: "correct-horse" }),
      rejectsWith("auth.emailInvalid"),
    );
    assert.equal(auth.accounts.length, 0);
  });

  it("rejects a weak password", async () => {
    await assert.rejects(
      () => registerUseCase({ auth, logger })({ email: "dony@example.com", password: "short" }),
      rejectsWith("auth.passwordTooShort"),
    );
    assert.equal(auth.accounts.length, 0);
  });
});
