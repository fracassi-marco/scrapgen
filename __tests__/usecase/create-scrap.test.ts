import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createScrapUseCase } from "../../usecase/create-scrap.ts";
import {
  FailingScrapRepository,
  FailingImageStorage,
  FakeImageStorage,
  fixedClock,
  InMemoryScrapRepository,
  imageUpload,
  RecordingLogger,
  SequenceIds,
  user,
} from "../support/fakes.ts";

function setup() {
  const scraps = new InMemoryScrapRepository();
  const storage = new FakeImageStorage();
  const logger = new RecordingLogger();
  const useCase = createScrapUseCase({
    scraps,
    storage,
    ids: new SequenceIds(),
    clock: fixedClock,
    logger,
  });
  return { scraps, storage, logger, useCase };
}

describe("createScrapUseCase", () => {
  it("stores the photo and saves the scrap", async () => {
    const { scraps, storage, logger, useCase } = setup();

    const scrap = await useCase({
      actor: user,
      name: "  Washed linen ",
      description: "Leftover from a dress",
      color: "Oat",
      photo: imageUpload(),
    });

    assert.equal(scrap.name, "Washed linen");
    assert.equal(scrap.userId, user.id);
    assert.equal(
      scrap.createdAt.toISOString(),
      "2026-03-01T09:30:00.000Z",
    );
    assert.ok(scrap.imageKey.startsWith(`scraps/${user.id}/`));
    assert.ok(scrap.imageKey.endsWith(".jpg"));
    assert.equal(storage.putCalls.length, 1);
    assert.equal(scraps.items.length, 1);
    assert.deepEqual(logger.messages("info"), ["scrap created"]);
    assert.equal(logger.entries[0]?.context.scrapId, scrap.id);
  });

  it("validates before uploading anything", async () => {
    const { scraps, storage, useCase } = setup();

    await assert.rejects(
      useCase({
        actor: user,
        name: " ",
        description: "",
        color: "",
        photo: imageUpload(),
      }),
      /Scrap name is required/,
    );

    assert.equal(storage.putCalls.length, 0);
    assert.equal(scraps.items.length, 0);
  });

  it("does not save a record when the upload fails", async () => {
    const scraps = new InMemoryScrapRepository();
    const useCase = createScrapUseCase({
      scraps,
      storage: new FailingImageStorage(),
      ids: new SequenceIds(),
      clock: fixedClock,
      logger: new RecordingLogger(),
    });

    await assert.rejects(
      useCase({
        actor: user,
        name: "Linen",
        description: "",
        color: "",
        photo: imageUpload(),
      }),
      /storage unavailable/,
    );
    assert.equal(scraps.items.length, 0);
  });

  it("removes the uploaded photo when the database write fails", async () => {
    const storage = new FakeImageStorage();
    const useCase = createScrapUseCase({
      scraps: new FailingScrapRepository(),
      storage,
      ids: new SequenceIds(),
      clock: fixedClock,
      logger: new RecordingLogger(),
    });

    await assert.rejects(
      useCase({
        actor: user,
        name: "Linen",
        description: "",
        color: "",
        photo: imageUpload(),
      }),
      /database unavailable/,
    );

    assert.equal(storage.putCalls.length, 1);
    assert.deepEqual(storage.deleteCalls, [
      storage.putCalls[0]?.key,
    ]);
    assert.equal(storage.files.size, 0);
  });
});
