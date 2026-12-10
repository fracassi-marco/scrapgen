import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createCreationUseCase } from "../../usecase/create-creation.ts";
import {
  FailingImageStorage,
  FailingCreationRepository,
  FakeImageStorage,
  fixedClock,
  InMemoryCreationRepository,
  imageUpload,
  RecordingLogger,
  SequenceIds,
  user,
} from "../support/fakes.ts";

function setup() {
  const creations = new InMemoryCreationRepository();
  const storage = new FakeImageStorage();
  const logger = new RecordingLogger();
  const useCase = createCreationUseCase({
    creations,
    storage,
    ids: new SequenceIds(),
    clock: fixedClock,
    logger,
  });
  return { creations, storage, logger, useCase };
}

describe("createCreationUseCase", () => {
  it("stores the photo and saves the creation with components", async () => {
    const { creations, storage, logger, useCase } = setup();

    const creation = await useCase({
      actor: user,
      name: "  Zip pouch ",
      description: "Small pouch",
      photo: imageUpload({ contentType: "image/png", filename: "pouch.png" }),
      components: [
        { name: "Body", location: "the large lower part" },
        { name: "Closure", location: "the flap on top" },
      ],
    });

    assert.equal(creation.name, "Zip pouch");
    assert.equal(creation.components.length, 2);
    assert.ok(creation.imageKey.startsWith(`creations/${user.id}/`));
    assert.ok(creation.imageKey.endsWith(".png"));
    assert.equal(storage.putCalls.length, 1);
    assert.equal(creations.items.length, 1);
    assert.deepEqual(logger.messages("info"), ["creation created"]);
    assert.equal(logger.entries[0]?.context.creationId, creation.id);
  });

  it("saves the fabrics and accessories needed", async () => {
    const { creations, useCase } = setup();

    const creation = await useCase({
      actor: user,
      name: "Pouch",
      description: "",
      photo: imageUpload(),
      components: [{ name: "Body" }],
      materials: [
        { name: "Main fabric", quantity: 5, unit: "m2" },
        { name: "Lining", quantity: 3, unit: "m2" },
        { name: "Buttons", quantity: 3, unit: "pcs" },
        { name: "Hooks", quantity: 2, unit: "pcs" },
      ],
    });

    assert.equal(creation.materials.length, 4);
    assert.equal(creations.items[0]?.materials[3]?.name, "Hooks");
    assert.equal(
      new Set(creation.materials.map((material) => material.id)).size,
      4,
    );
  });

  it("rejects an empty component list before uploading", async () => {
    const { creations, storage, useCase } = setup();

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
    assert.equal(creations.items.length, 0);
  });

  it("does not save a record when the upload fails", async () => {
    const creations = new InMemoryCreationRepository();
    const useCase = createCreationUseCase({
      creations,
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
    assert.equal(creations.items.length, 0);
  });

  it("removes the uploaded photo when the database write fails", async () => {
    const storage = new FakeImageStorage();
    const useCase = createCreationUseCase({
      creations: new FailingCreationRepository(),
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
