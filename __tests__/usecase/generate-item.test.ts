import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Scrap } from "../../domain/scrap/scrap.ts";
import { createCreation } from "../../domain/creation/creation.ts";
import { generateItemUseCase } from "../../usecase/generate-item.ts";
import {
  FailingGenerationRepository,
  FakeImageGenerator,
  FakeImageStorage,
  fixedClock,
  InMemoryScrapRepository,
  InMemoryGenerationRepository,
  InMemoryCreationRepository,
  RecordingLogger,
  SequenceIds,
  user,
} from "../support/fakes.ts";

const creation = createCreation({
  id: "creation-1",
  userId: user.id,
  name: "Pouch",
  description: "",
  imageKey: "creations/user-1/pouch.jpg",
  components: [
    { id: "body", name: "Body", location: "the large lower part" },
    { id: "closure", name: "Closure", location: "the flap on top" },
  ],
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

const linen: Scrap = {
  id: "linen",
  userId: user.id,
  name: "Linen",
  description: "",
  color: "Oat",
  status: "available",
  imageKey: "scraps/user-1/linen.jpg",
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
};

const cotton: Scrap = {
  id: "cotton",
  userId: user.id,
  name: "Cotton",
  description: "",
  color: "Rust",
  status: "available",
  imageKey: "scraps/user-1/cotton.jpg",
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
};

function setup() {
  const creations = new InMemoryCreationRepository();
  const scraps = new InMemoryScrapRepository();
  const generations = new InMemoryGenerationRepository();
  const storage = new FakeImageStorage();
  const generator = new FakeImageGenerator();
  const logger = new RecordingLogger();
  creations.items.push(creation);
  scraps.items.push(linen, cotton);

  const useCase = generateItemUseCase({
    creations,
    scraps,
    generations,
    generator,
    storage,
    ids: new SequenceIds(),
    clock: fixedClock,
    logger,
  });

  return { creations, scraps, generations, storage, generator, logger, useCase };
}

describe("generateItemUseCase", () => {
  it("renders the image and saves the generation", async () => {
    const { generations, storage, generator, logger, useCase } = setup();

    const generation = await useCase({
      actor: user,
      creationId: "creation-1",
      selections: [
        { componentId: "body", scrapId: "linen" },
        { componentId: "closure", scrapId: "cotton" },
      ],
    });

    assert.equal(generation.creationName, "Pouch");
    assert.equal(generation.components.length, 2);
    assert.equal(generation.components[0]?.scrapName, "Linen");
    assert.equal(generation.components[1]?.scrapName, "Cotton");
    assert.ok(generation.imageKey.startsWith(`generations/${user.id}/`));
    assert.equal(generation.imageKey.endsWith(".jpg"), true);
    assert.equal(generations.items.length, 1);
    assert.equal(storage.putCalls.length, 1);
    assert.equal(storage.putCalls[0]?.file.contentType, "image/jpeg");
    assert.equal(generator.requests.length, 1);
    assert.deepEqual(
      generator.requests[0]?.assignments.map((assignment) => assignment.scrap.id),
      ["linen", "cotton"],
    );
    assert.deepEqual(logger.messages("info"), ["item generated"]);
    assert.equal(logger.entries[0]?.context.generationId, generation.id);
  });

  it("saves the optional custom title", async () => {
    const { useCase } = setup();

    const generation = await useCase({
      actor: user,
      creationId: "creation-1",
      title: "Summer bag",
      selections: [
        { componentId: "body", scrapId: "linen" },
        { componentId: "closure", scrapId: "cotton" },
      ],
    });

    assert.equal(generation.title, "Summer bag");
  });

  it("rejects an unknown creation", async () => {
    const { storage, generator, useCase } = setup();

    await assert.rejects(
      useCase({
        actor: user,
        creationId: "missing",
        selections: [],
      }),
      (error: unknown) =>
        error instanceof Error && error.name === "NotFoundError",
    );
    assert.equal(generator.requests.length, 0);
    assert.equal(storage.putCalls.length, 0);
  });

  it("rejects an incomplete selection before rendering", async () => {
    const { generator, storage, useCase } = setup();

    await assert.rejects(
      useCase({
        actor: user,
        creationId: "creation-1",
        selections: [{ componentId: "body", scrapId: "linen" }],
      }),
      /every component/,
    );
    assert.equal(generator.requests.length, 0);
    assert.equal(storage.putCalls.length, 0);
  });

  it("does not store anything when rendering fails", async () => {
    const { storage, generations, generator, logger, useCase } = setup();
    generator.failWith = new Error("render failed");

    await assert.rejects(
      useCase({
        actor: user,
        creationId: "creation-1",
        selections: [
          { componentId: "body", scrapId: "linen" },
          { componentId: "closure", scrapId: "cotton" },
        ],
      }),
      /render failed/,
    );

    assert.equal(storage.putCalls.length, 0);
    assert.equal(generations.items.length, 0);
    assert.deepEqual(logger.messages("error"), ["item generation failed"]);
  });

  it("removes the rendered image when the database write fails", async () => {
    const creations = new InMemoryCreationRepository();
    const scraps = new InMemoryScrapRepository();
    const storage = new FakeImageStorage();
    creations.items.push(creation);
    scraps.items.push(linen, cotton);

    const useCase = generateItemUseCase({
      creations,
      scraps,
      generations: new FailingGenerationRepository(),
      generator: new FakeImageGenerator(),
      storage,
      ids: new SequenceIds(),
      clock: fixedClock,
      logger: new RecordingLogger(),
    });

    await assert.rejects(
      useCase({
        actor: user,
        creationId: "creation-1",
        selections: [
          { componentId: "body", scrapId: "linen" },
          { componentId: "closure", scrapId: "cotton" },
        ],
      }),
      /database unavailable/,
    );

    assert.equal(storage.files.size, 0);
    assert.deepEqual(storage.deleteCalls, [storage.putCalls[0]?.key]);
  });
});
