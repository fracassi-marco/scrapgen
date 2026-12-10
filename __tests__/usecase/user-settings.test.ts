import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getUserSettingsUseCase } from "../../usecase/get-user-settings.ts";
import { updateUserSettingsUseCase } from "../../usecase/update-user-settings.ts";
import {
  InMemoryUserSettingsRepository,
  RecordingLogger,
  user,
} from "../support/fakes.ts";

describe("getUserSettingsUseCase", () => {
  it("defaults to the browser language when nothing is saved", async () => {
    const settings = new InMemoryUserSettingsRepository();

    const result = await getUserSettingsUseCase({ settings })({ actor: user });

    assert.deepEqual(result, { userId: user.id, language: "browser" });
  });

  it("returns the saved settings of the actor", async () => {
    const settings = new InMemoryUserSettingsRepository();
    await settings.save({ userId: user.id, language: "it" });
    await settings.save({ userId: "someone-else", language: "en" });

    const result = await getUserSettingsUseCase({ settings })({ actor: user });

    assert.deepEqual(result, { userId: user.id, language: "it" });
  });
});

describe("updateUserSettingsUseCase", () => {
  it("saves the language preference and logs the change", async () => {
    const settings = new InMemoryUserSettingsRepository();
    const logger = new RecordingLogger();

    const result = await updateUserSettingsUseCase({ settings, logger })({
      actor: user,
      language: "it",
    });

    assert.deepEqual(result, { userId: user.id, language: "it" });
    assert.deepEqual(await settings.find(user.id), {
      userId: user.id,
      language: "it",
    });
    assert.deepEqual(logger.messages("info"), ["user settings updated"]);
  });

  it("can go back to the browser language", async () => {
    const settings = new InMemoryUserSettingsRepository();
    await settings.save({ userId: user.id, language: "en" });

    await updateUserSettingsUseCase({ settings, logger: new RecordingLogger() })(
      { actor: user, language: "browser" },
    );

    assert.equal((await settings.find(user.id))?.language, "browser");
  });

  it("rejects unsupported languages", async () => {
    const settings = new InMemoryUserSettingsRepository();

    await assert.rejects(
      updateUserSettingsUseCase({ settings, logger: new RecordingLogger() })({
        actor: user,
        language: "fr",
      }),
      (error: unknown) =>
        error instanceof Error &&
        error.name === "ValidationError" &&
        "code" in error &&
        error.code === "settings.languageUnsupported",
    );
    assert.equal(await settings.find(user.id), null);
  });
});
