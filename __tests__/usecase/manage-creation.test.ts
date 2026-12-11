import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createCreation } from "../../domain/creation/creation.ts";
import { createGeneration } from "../../domain/generation/generation.ts";
import { createScrap } from "../../domain/scrap/scrap.ts";
import { deleteCreationUseCase } from "../../usecase/delete-creation.ts";
import { updateCreationUseCase } from "../../usecase/update-creation.ts";
import {
  FailingCreationRepository,
  FakeImageStorage,
  InMemoryCreationRepository,
  InMemoryGenerationRepository,
  RecordingLogger,
  SequenceIds,
  user,
} from "../support/fakes.ts";

const creation = createCreation({
  id: "creation-1",
  userId: user.id,
  name: "Pouch",
  description: "",
  imageKey: `creations/${user.id}/pouch.jpg`,
  components: [
    { id: "c1", name: "Body", location: "the upper part" },
    { id: "c2", name: "Base", location: "the bottom" },
  ],
  materials: [{ id: "m1", name: "Fabric", quantity: 2, unit: "m2" }],
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
});

function seeded() {
  const creations = new InMemoryCreationRepository();
  creations.items.push(creation);
  return creations;
}

describe("updateCreationUseCase", () => {
  it("replaces details, components and materials", async () => {
    const creations = seeded();
    const logger = new RecordingLogger();

    const updated = await updateCreationUseCase({
      creations,
      ids: new SequenceIds(),
      logger,
    })({
      actor: user,
      creationId: "creation-1",
      name: "Big pouch",
      description: "Bigger",
      components: [{ name: "Whole", location: "" }],
      materials: [
        { name: "Fabric", quantity: 5, unit: "m2" },
        { name: "Buttons", quantity: 3, unit: "pcs" },
        { name: "Hooks", quantity: 2, unit: "pcs" },
      ],
    });

    assert.equal(updated.name, "Big pouch");
    assert.deepEqual(
      updated.materials.map((m) => [m.name, m.quantity, m.unit]),
      [
        ["Fabric", 5, "m2"],
        ["Buttons", 3, "pcs"],
        ["Hooks", 2, "pcs"],
      ],
    );
    assert.deepEqual(
      creations.items[0]?.components.map((c) => c.name),
      ["Whole"],
    );
    assert.deepEqual(logger.messages("info"), ["creation updated"]);
  });

  it("can clear the materials", async () => {
    const creations = seeded();
    await updateCreationUseCase({
      creations,
      ids: new SequenceIds(),
      logger: new RecordingLogger(),
    })({
      actor: user,
      creationId: "creation-1",
      name: "Pouch",
      description: "",
      components: [{ name: "Whole", location: "" }],
      materials: [],
    });
    assert.deepEqual(creations.items[0]?.materials, []);
  });

  it("does not touch another user's creation", async () => {
    await assert.rejects(
      updateCreationUseCase({
        creations: seeded(),
        ids: new SequenceIds(),
        logger: new RecordingLogger(),
      })({
        actor: { id: "someone-else", email: "other@example.com" },
        creationId: "creation-1",
        name: "Hijacked",
        description: "",
        components: [{ name: "Whole", location: "" }],
        materials: [],
      }),
      /Creation not found/,
    );
  });

  it("rejects invalid materials", async () => {
    const creations = seeded();
    await assert.rejects(
      updateCreationUseCase({
        creations,
        ids: new SequenceIds(),
        logger: new RecordingLogger(),
      })({
        actor: user,
        creationId: "creation-1",
        name: "Pouch",
        description: "",
        components: [{ name: "Whole", location: "" }],
        materials: [{ name: "Buttons", quantity: 0, unit: "pcs" }],
      }),
      /quantity/i,
    );
    assert.equal(creations.items[0]?.materials.length, 1);
  });
});

describe("deleteCreationUseCase", () => {
  async function generationsWithStudy() {
    const generations = new InMemoryGenerationRepository();
    const scrap = createScrap({
      id: "scrap-1",
      userId: user.id,
      name: "Linen",
      description: "",
      color: "",
      imageKey: `scraps/${user.id}/linen.jpg`,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    });
    await generations.create(
      createGeneration({
        id: "gen-1",
        userId: user.id,
        creation,
        imageKey: `generations/${user.id}/gen.jpg`,
        assignments: creation.components.map((component) => ({
          component,
          scrap,
        })),
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
      }),
    );
    return generations;
  }

  it("removes the creation and its photo", async () => {
    const creations = seeded();
    const storage = new FakeImageStorage();
    const logger = new RecordingLogger();

    await deleteCreationUseCase({
      creations,
      generations: new InMemoryGenerationRepository(),
      storage,
      logger,
    })({ actor: user, creationId: "creation-1" });

    assert.equal(creations.items.length, 0);
    assert.deepEqual(storage.deleteCalls, [creation.imageKey]);
    assert.deepEqual(logger.messages("info"), ["creation deleted"]);
  });

  it("keeps the photo while a saved study still shows it", async () => {
    const creations = seeded();
    const storage = new FakeImageStorage();

    await deleteCreationUseCase({
      creations,
      generations: await generationsWithStudy(),
      storage,
      logger: new RecordingLogger(),
    })({ actor: user, creationId: "creation-1" });

    assert.equal(creations.items.length, 0);
    assert.deepEqual(storage.deleteCalls, []);
  });

  it("fails for a creation that does not exist", async () => {
    await assert.rejects(
      deleteCreationUseCase({
        creations: new InMemoryCreationRepository(),
        generations: new InMemoryGenerationRepository(),
        storage: new FakeImageStorage(),
        logger: new RecordingLogger(),
      })({ actor: user, creationId: "missing" }),
      /Creation not found/,
    );
  });

  it("keeps the photo when the database delete fails", async () => {
    const creations = new FailingCreationRepository();
    creations.items.push(creation);
    const storage = new FakeImageStorage();

    await assert.rejects(
      deleteCreationUseCase({
        creations,
        generations: new InMemoryGenerationRepository(),
        storage,
        logger: new RecordingLogger(),
      })({ actor: user, creationId: "creation-1" }),
      /database unavailable/,
    );
    assert.deepEqual(storage.deleteCalls, []);
  });
});
