import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createPatternUseCase } from "../../usecase/create-pattern.ts";
import {
  FailingImageStorage,
  FailingPatternRepository,
  FakeImageStorage,
  fixedClock,
  InMemoryPatternRepository,
  imageUpload,
  RecordingLogger,
  SequenceIds,
  user,
} from "../support/fakes.ts";

function setup() {
  const patterns = new InMemoryPatternRepository();
  const storage = new FakeImageStorage();
  const logger = new RecordingLogger();
  const useCase = createPatternUseCase({
    patterns,
    storage,
    ids: new SequenceIds(),
    clock: fixedClock,
    logger,
  });
  return { patterns, storage, logger, useCase };
}

describe("createPatternUseCase", () => {
  it("stores the photo and saves the pattern with components", async () => {
    const { patterns, storage, logger, useCase } = setup();

    const pattern = await useCase({
      actor: user,
      name: "  Zip pouch ",
      description: "Small pouch",
      photo: imageUpload({ contentType: "image/png", filename: "pouch.png" }),
      components: [{ name: "Body" }, { name: "Closure" }],
    });

    assert.equal(pattern.name, "Zip pouch");
    assert.equal(pattern.components.length, 2);
    assert.ok(pattern.imageKey.startsWith(`patterns/${user.id}/`));
    assert.ok(pattern.imageKey.endsWith(".png"));
    assert.equal(storage.putCalls.length, 1);
    assert.equal(patterns.items.length, 1);
    assert.deepEqual(logger.messages("info"), ["pattern created"]);
    assert.equal(logger.entries[0]?.context.patternId, pattern.id);
  });

  it("rejects an empty component list before uploading", async () => {
    const { patterns, storage, useCase } = setup();

    await assert.rejects(
      useCase({
        actor: user,
        name: "Pouch",
        description: "",
        photo: imageUpload(),
        components: [],
      }),
      /at least one component/,
    );

    assert.equal(storage.putCalls.length, 0);
    assert.equal(patterns.items.length, 0);
  });

  it("does not save a record when the upload fails", async () => {
    const patterns = new InMemoryPatternRepository();
    const useCase = createPatternUseCase({
      patterns,
      storage: new FailingImageStorage(),
      ids: new SequenceIds(),
      clock: fixedClock,
      logger: new RecordingLogger(),
    });

    await assert.rejects(
      useCase({
        actor: user,
        name: "Pouch",
        description: "",
        photo: imageUpload(),
        components: [{ name: "Body" }],
      }),
      /storage unavailable/,
    );
    assert.equal(patterns.items.length, 0);
  });

  it("removes the uploaded photo when the database write fails", async () => {
    const storage = new FakeImageStorage();
    const useCase = createPatternUseCase({
      patterns: new FailingPatternRepository(),
      storage,
      ids: new SequenceIds(),
      clock: fixedClock,
      logger: new RecordingLogger(),
    });

    await assert.rejects(
      useCase({
        actor: user,
        name: "Pouch",
        description: "",
        photo: imageUpload(),
        components: [{ name: "Body" }],
      }),
      /database unavailable/,
    );

    assert.deepEqual(storage.deleteCalls, [storage.putCalls[0]?.key]);
    assert.equal(storage.files.size, 0);
  });
});
