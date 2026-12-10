import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Fabric } from "../../domain/fabric/fabric.ts";
import { createPattern } from "../../domain/pattern/pattern.ts";
import { generateItemUseCase } from "../../usecase/generate-item.ts";
import {
  FailingGenerationRepository,
  FakeImageGenerator,
  FakeImageStorage,
  fixedClock,
  InMemoryFabricRepository,
  InMemoryGenerationRepository,
  InMemoryPatternRepository,
  RecordingLogger,
  SequenceIds,
  user,
} from "../support/fakes.ts";

const pattern = createPattern({
  id: "pattern-1",
  userId: user.id,
  name: "Pouch",
  description: "",
  imageKey: "patterns/user-1/pouch.jpg",
  components: [
    { id: "body", name: "Body" },
    { id: "closure", name: "Closure" },
  ],
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

const linen: Fabric = {
  id: "linen",
  userId: user.id,
  name: "Linen",
  description: "",
  color: "Oat",
  imageKey: "fabrics/user-1/linen.jpg",
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
};

const cotton: Fabric = {
  id: "cotton",
  userId: user.id,
  name: "Cotton",
  description: "",
  color: "Rust",
  imageKey: "fabrics/user-1/cotton.jpg",
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
};

function setup() {
  const patterns = new InMemoryPatternRepository();
  const fabrics = new InMemoryFabricRepository();
  const generations = new InMemoryGenerationRepository();
  const storage = new FakeImageStorage();
  const generator = new FakeImageGenerator();
  const logger = new RecordingLogger();
  patterns.items.push(pattern);
  fabrics.items.push(linen, cotton);

  const useCase = generateItemUseCase({
    patterns,
    fabrics,
    generations,
    generator,
    storage,
    ids: new SequenceIds(),
    clock: fixedClock,
    logger,
  });

  return { patterns, fabrics, generations, storage, generator, logger, useCase };
}

describe("generateItemUseCase", () => {
  it("renders the image and saves the generation", async () => {
    const { generations, storage, generator, logger, useCase } = setup();

    const generation = await useCase({
      actor: user,
      patternId: "pattern-1",
      selections: [
        { componentId: "body", fabricId: "linen" },
        { componentId: "closure", fabricId: "cotton" },
      ],
    });

    assert.equal(generation.patternName, "Pouch");
    assert.equal(generation.components.length, 2);
    assert.equal(generation.components[0]?.fabricName, "Linen");
    assert.equal(generation.components[1]?.fabricName, "Cotton");
    assert.ok(generation.imageKey.startsWith(`generations/${user.id}/`));
    assert.equal(generation.imageKey.endsWith(".jpg"), true);
    assert.equal(generations.items.length, 1);
    assert.equal(storage.putCalls.length, 1);
    assert.equal(storage.putCalls[0]?.file.contentType, "image/jpeg");
    assert.equal(generator.requests.length, 1);
    assert.deepEqual(
      generator.requests[0]?.assignments.map((assignment) => assignment.fabric.id),
      ["linen", "cotton"],
    );
    assert.deepEqual(logger.messages("info"), ["item generated"]);
    assert.equal(logger.entries[0]?.context.generationId, generation.id);
  });

  it("rejects an unknown pattern", async () => {
    const { storage, generator, useCase } = setup();

    await assert.rejects(
      useCase({
        actor: user,
        patternId: "missing",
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
        patternId: "pattern-1",
        selections: [{ componentId: "body", fabricId: "linen" }],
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
        patternId: "pattern-1",
        selections: [
          { componentId: "body", fabricId: "linen" },
          { componentId: "closure", fabricId: "cotton" },
        ],
      }),
      /render failed/,
    );

    assert.equal(storage.putCalls.length, 0);
    assert.equal(generations.items.length, 0);
    assert.deepEqual(logger.messages("error"), ["item generation failed"]);
  });

  it("removes the rendered image when the database write fails", async () => {
    const patterns = new InMemoryPatternRepository();
    const fabrics = new InMemoryFabricRepository();
    const storage = new FakeImageStorage();
    patterns.items.push(pattern);
    fabrics.items.push(linen, cotton);

    const useCase = generateItemUseCase({
      patterns,
      fabrics,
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
        patternId: "pattern-1",
        selections: [
          { componentId: "body", fabricId: "linen" },
          { componentId: "closure", fabricId: "cotton" },
        ],
      }),
      /database unavailable/,
    );

    assert.equal(storage.files.size, 0);
    assert.deepEqual(storage.deleteCalls, [storage.putCalls[0]?.key]);
  });
});
