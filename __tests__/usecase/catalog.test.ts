import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Scrap } from "../../domain/scrap/scrap.ts";
import {
  createGeneration,
  planGeneration,
} from "../../domain/generation/generation.ts";
import { createCreation } from "../../domain/creation/creation.ts";
import { getGenerationUseCase } from "../../usecase/get-generation.ts";
import { getCreationUseCase } from "../../usecase/get-creation.ts";
import { listScrapsUseCase } from "../../usecase/list-scraps.ts";
import { listGenerationsUseCase } from "../../usecase/list-generations.ts";
import { listCreationsUseCase } from "../../usecase/list-creations.ts";
import {
  InMemoryScrapRepository,
  InMemoryGenerationRepository,
  InMemoryCreationRepository,
  user,
} from "../support/fakes.ts";

const creation = createCreation({
  id: "creation-1",
  userId: user.id,
  name: "Pouch",
  description: "",
  imageKey: "creations/user-1/pouch.jpg",
  components: [{ id: "body", name: "Body" }],
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

const scrap: Scrap = {
  id: "linen",
  userId: user.id,
  name: "Linen",
  description: "",
  color: "Oat",
  status: "available",
  imageKey: "scraps/user-1/linen.jpg",
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
};

const generation = createGeneration({
  id: "generation-1",
  userId: user.id,
  creation,
  imageKey: "generations/user-1/result.jpg",
  assignments: planGeneration({
    creation,
    scraps: [scrap],
    selections: [{ componentId: "body", scrapId: "linen" }],
  }),
  createdAt: new Date("2026-03-01T09:00:00.000Z"),
});

describe("catalog use cases", () => {
  it("lists only the actor's scraps", async () => {
    const scraps = new InMemoryScrapRepository();
    scraps.items.push(
      scrap,
      { ...scrap, id: "other", userId: "user-2" },
    );

    const result = await listScrapsUseCase({ scraps })({ actor: user });

    assert.deepEqual(result.map((item) => item.id), ["linen"]);
  });

  it("lists only the actor's creations", async () => {
    const creations = new InMemoryCreationRepository();
    creations.items.push(
      creation,
      { ...creation, id: "other", userId: "user-2" },
    );

    const result = await listCreationsUseCase({ creations })({ actor: user });

    assert.deepEqual(result.map((item) => item.id), ["creation-1"]);
  });

  it("finds a creation owned by the actor", async () => {
    const creations = new InMemoryCreationRepository();
    creations.items.push(creation);

    const found = await getCreationUseCase({ creations })({
      actor: user,
      creationId: "creation-1",
    });

    assert.equal(found.name, "Pouch");
  });

  it("throws when the creation does not belong to the actor", async () => {
    const creations = new InMemoryCreationRepository();
    creations.items.push(creation);

    await assert.rejects(
      getCreationUseCase({ creations })({
        actor: { id: "user-2", email: "other@example.com" },
        creationId: "creation-1",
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
    assert.equal(found.creationName, "Pouch");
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
