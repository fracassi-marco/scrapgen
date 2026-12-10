import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { signInUseCase } from "../../usecase/sign-in.ts";
import {
  FakeAuthenticator,
  RecordingLogger,
} from "../support/fakes.ts";

describe("signInUseCase", () => {
  it("returns the user for valid mock credentials", async () => {
    const logger = new RecordingLogger();
    const useCase = signInUseCase({
      authenticator: new FakeAuthenticator(),
      logger,
    });

    const signedIn = await useCase({ username: "  dony ", password: "123456" });

    assert.deepEqual(signedIn, { id: "user-dony", username: "dony" });
    assert.deepEqual(logger.messages("info"), ["user signed in"]);
    assert.equal(logger.entries[0]?.context.userId, "user-dony");
  });

  it("returns null and warns when credentials do not match", async () => {
    const logger = new RecordingLogger();
    const useCase = signInUseCase({
      authenticator: new FakeAuthenticator(),
      logger,
    });

    const signedIn = await useCase({ username: "dony", password: "wrong" });

    assert.equal(signedIn, null);
    assert.deepEqual(logger.messages("warn"), ["sign-in rejected"]);
    assert.equal("password" in (logger.entries[0]?.context ?? {}), false);
  });
});
