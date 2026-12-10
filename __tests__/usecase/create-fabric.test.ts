import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createFabricUseCase } from "../../usecase/create-fabric.ts";
import {
  FailingFabricRepository,
  FailingImageStorage,
  FakeImageStorage,
  fixedClock,
  InMemoryFabricRepository,
  imageUpload,
  RecordingLogger,
  SequenceIds,
  user,
} from "../support/fakes.ts";

function setup() {
  const fabrics = new InMemoryFabricRepository();
  const storage = new FakeImageStorage();
  const logger = new RecordingLogger();
  const useCase = createFabricUseCase({
    fabrics,
    storage,
    ids: new SequenceIds(),
    clock: fixedClock,
    logger,
  });
  return { fabrics, storage, logger, useCase };
}

describe("createFabricUseCase", () => {
  it("stores the photo and saves the fabric", async () => {
    const { fabrics, storage, logger, useCase } = setup();

    const fabric = await useCase({
      actor: user,
      name: "  Washed linen ",
      description: "Leftover from a dress",
      color: "Oat",
      photo: imageUpload(),
    });

    assert.equal(fabric.name, "Washed linen");
    assert.equal(fabric.userId, user.id);
    assert.equal(
      fabric.createdAt.toISOString(),
      "2026-03-01T09:30:00.000Z",
    );
    assert.ok(fabric.imageKey.startsWith(`fabrics/${user.id}/`));
    assert.ok(fabric.imageKey.endsWith(".jpg"));
    assert.equal(storage.putCalls.length, 1);
    assert.equal(fabrics.items.length, 1);
    assert.deepEqual(logger.messages("info"), ["fabric created"]);
    assert.equal(logger.entries[0]?.context.fabricId, fabric.id);
  });

  it("validates before uploading anything", async () => {
    const { fabrics, storage, useCase } = setup();

    await assert.rejects(
      useCase({
        actor: user,
        name: " ",
        description: "",
        color: "",
        photo: imageUpload(),
      }),
      /Fabric name is required/,
    );

    assert.equal(storage.putCalls.length, 0);
    assert.equal(fabrics.items.length, 0);
  });

  it("does not save a record when the upload fails", async () => {
    const fabrics = new InMemoryFabricRepository();
    const useCase = createFabricUseCase({
      fabrics,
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
    assert.equal(fabrics.items.length, 0);
  });

  it("removes the uploaded photo when the database write fails", async () => {
    const storage = new FakeImageStorage();
    const useCase = createFabricUseCase({
      fabrics: new FailingFabricRepository(),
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
