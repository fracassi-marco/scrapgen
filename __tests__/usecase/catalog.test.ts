import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Fabric } from "../../domain/fabric/fabric.ts";
import {
  createGeneration,
  planGeneration,
} from "../../domain/generation/generation.ts";
import { createPattern } from "../../domain/pattern/pattern.ts";
import { getGenerationUseCase } from "../../usecase/get-generation.ts";
import { getPatternUseCase } from "../../usecase/get-pattern.ts";
import { listFabricsUseCase } from "../../usecase/list-fabrics.ts";
import { listGenerationsUseCase } from "../../usecase/list-generations.ts";
import { listPatternsUseCase } from "../../usecase/list-patterns.ts";
import {
  InMemoryFabricRepository,
  InMemoryGenerationRepository,
  InMemoryPatternRepository,
  user,
} from "../support/fakes.ts";

const pattern = createPattern({
  id: "pattern-1",
  userId: user.id,
  name: "Pouch",
  description: "",
  imageKey: "patterns/user-1/pouch.jpg",
  components: [{ id: "body", name: "Body" }],
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

const fabric: Fabric = {
  id: "linen",
  userId: user.id,
  name: "Linen",
  description: "",
  color: "Oat",
  imageKey: "fabrics/user-1/linen.jpg",
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
};

const generation = createGeneration({
  id: "generation-1",
  userId: user.id,
  pattern,
  imageKey: "generations/user-1/result.jpg",
  assignments: planGeneration({
    pattern,
    fabrics: [fabric],
    selections: [{ componentId: "body", fabricId: "linen" }],
  }),
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

describe("catalog use cases", () => {
  it("lists only the actor's fabrics", async () => {
    const fabrics = new InMemoryFabricRepository();
    fabrics.items.push(
      fabric,
      { ...fabric, id: "other", userId: "user-2" },
    );

    const result = await listFabricsUseCase({ fabrics })({ actor: user });

    assert.deepEqual(result.map((item) => item.id), ["linen"]);
  });

  it("lists only the actor's patterns", async () => {
    const patterns = new InMemoryPatternRepository();
    patterns.items.push(
      pattern,
      { ...pattern, id: "other", userId: "user-2" },
    );

    const result = await listPatternsUseCase({ patterns })({ actor: user });

    assert.deepEqual(result.map((item) => item.id), ["pattern-1"]);
  });

  it("finds a pattern owned by the actor", async () => {
    const patterns = new InMemoryPatternRepository();
    patterns.items.push(pattern);

    const found = await getPatternUseCase({ patterns })({
      actor: user,
      patternId: "pattern-1",
    });

    assert.equal(found.name, "Pouch");
  });

  it("throws when the pattern does not belong to the actor", async () => {
    const patterns = new InMemoryPatternRepository();
    patterns.items.push(pattern);

    await assert.rejects(
      getPatternUseCase({ patterns })({
        actor: { id: "user-2", username: "other" },
        patternId: "pattern-1",
      }),
      (error: unknown) =>
        error instanceof Error && error.name === "NotFoundError",
    );
  });

  it("lists and finds generations for the actor", async () => {
    const generations = new InMemoryGenerationRepository();
    generations.items.push(generation);

    const list = await listGenerationsUseCase({ generations })({
      actor: user,
    });
    assert.deepEqual(list.map((item) => item.id), ["generation-1"]);

    const found = await getGenerationUseCase({ generations })({
      actor: user,
      generationId: "generation-1",
    });
    assert.equal(found.patternName, "Pouch");
  });

  it("throws when a generation is not found", async () => {
    const generations = new InMemoryGenerationRepository();

    await assert.rejects(
      getGenerationUseCase({ generations })({
        actor: user,
        generationId: "missing",
      }),
      (error: unknown) =>
        error instanceof Error && error.name === "NotFoundError",
    );
  });
});
