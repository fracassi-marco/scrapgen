import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { signInUseCase } from "../../usecase/sign-in.ts";
import { FakeAuthGateway, RecordingLogger } from "../support/fakes.ts";

describe("signInUseCase", () => {
  let auth: FakeAuthGateway;
  let logger: RecordingLogger;

  beforeEach(async () => {
    auth = new FakeAuthGateway();
    logger = new RecordingLogger();
    await auth.signUp("dony@example.com", "correct-horse");
  });

  it("returns the user for valid credentials, normalizing the email", async () => {
    const useCase = signInUseCase({ auth, logger });

    const signedIn = await useCase({
      email: "  Dony@Example.com ",
      password: "correct-horse",
    });

    assert.deepEqual(signedIn, { id: "id-1", email: "dony@example.com" });
    assert.deepEqual(logger.messages("info"), ["user signed in"]);
    assert.equal(logger.entries[0]?.context.userId, "id-1");
  });

  it("returns null and warns when the password is wrong", async () => {
    const useCase = signInUseCase({ auth, logger });

    const signedIn = await useCase({ email: "dony@example.com", password: "wrong" });

    assert.equal(signedIn, null);
    assert.deepEqual(logger.messages("warn"), ["sign-in rejected"]);
    assert.equal("password" in (logger.entries[0]?.context ?? {}), false);
    assert.equal("email" in (logger.entries[0]?.context ?? {}), false);
  });

  it("returns null for an unknown user", async () => {
    const useCase = signInUseCase({ auth, logger });

    const signedIn = await useCase({ email: "ghost@example.com", password: "whatever1" });

    assert.equal(signedIn, null);
    assert.deepEqual(logger.messages("warn"), ["sign-in rejected"]);
  });
});
