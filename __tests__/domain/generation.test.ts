import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Scrap } from "../../domain/scrap/scrap.ts";
import {
  createGeneration,
  groupByCreation,
  planGeneration,
} from "../../domain/generation/generation.ts";
import { createCreation } from "../../domain/creation/creation.ts";

const creation = createCreation({
  id: "creation-1",
  userId: "user-1",
  name: "Pouch",
  description: "",
  imageKey: "creations/user-1/pouch.jpg",
  components: [
    { id: "body", name: "Body", location: "the large lower part" },
    { id: "closure", name: "Closure", location: "the flap on top" },
  ],
  createdAt: new Date("2026-01-10T10:00:00.000Z"),
});

function scrap(id: string, userId: string): Scrap {
  return {
    id,
    userId,
    name: `Scrap ${id}`,
    description: "",
    color: "Blue",
    status: "available",
    imageKey: `scraps/${userId}/${id}.jpg`,
    createdAt: new Date("2026-01-10T10:00:00.000Z"),
  };
}

const linen = scrap("linen", "user-1");
const cotton = scrap("cotton", "user-1");

describe("planGeneration", () => {
  it("returns one assignment per component in creation order", () => {
    const assignments = planGeneration({
      creation,
      scraps: [cotton, linen],
      selections: [
        { componentId: "closure", scrapId: "cotton" },
        { componentId: "body", scrapId: "linen" },
      ],
    });

    assert.deepEqual(
      assignments.map((assignment) => ({
        component: assignment.component.name,
        scrap: assignment.scrap.name,
      })),
      [
        { component: "Body", scrap: "Scrap linen" },
        { component: "Closure", scrap: "Scrap cotton" },
      ],
    );
  });

  it("rejects a missing component selection", () => {
    assert.throws(
      () =>
        planGeneration({
          creation,
          scraps: [linen],
          selections: [{ componentId: "body", scrapId: "linen" }],
        }),
      /every component/i,
    );
  });

  it("rejects duplicate component selections", () => {
    assert.throws(
      () =>
        planGeneration({
          creation,
          scraps: [linen, cotton],
          selections: [
            { componentId: "body", scrapId: "linen" },
            { componentId: "body", scrapId: "cotton" },
            { componentId: "closure", scrapId: "linen" },
          ],
        }),
      /more than once/i,
    );
  });

  it("rejects an unknown component", () => {
    assert.throws(
      () =>
        planGeneration({
          creation,
          scraps: [linen],
          selections: [
            { componentId: "body", scrapId: "linen" },
            { componentId: "ghost", scrapId: "linen" },
          ],
        }),
      /unknown creation component/i,
    );
  });

  it("rejects a scrap outside the catalog", () => {
    assert.throws(
      () =>
        planGeneration({
          creation,
          scraps: [linen],
          selections: [
            { componentId: "body", scrapId: "linen" },
            { componentId: "closure", scrapId: "missing" },
          ],
        }),
      /not in your catalog/i,
    );
  });

  it("rejects a scrap owned by another workshop", () => {
    assert.throws(
      () =>
        planGeneration({
          creation,
          scraps: [linen, scrap("foreign", "user-2")],
          selections: [
            { componentId: "body", scrapId: "linen" },
            { componentId: "closure", scrapId: "foreign" },
          ],
        }),
      /does not belong/i,
    );
  });
});

describe("createGeneration", () => {
  it("snapshots creation and scrap data", () => {
    const assignments = planGeneration({
      creation,
      scraps: [linen, cotton],
      selections: [
        { componentId: "body", scrapId: "linen" },
        { componentId: "closure", scrapId: "cotton" },
      ],
    });

    const generation = createGeneration({
      id: "generation-1",
      userId: "user-1",
      creation,
      imageKey: "generations/user-1/result.jpg",
      assignments,
      createdAt: new Date("2026-02-01T12:00:00.000Z"),
    });

    assert.equal(generation.creationName, "Pouch");
    assert.equal(generation.creationImageKey, creation.imageKey);
    assert.equal(generation.components.length, 2);
    assert.deepEqual(
      generation.components.map((component) => ({
        id: component.id,
        componentId: component.componentId,
        scrapId: component.scrapId,
        position: component.position,
      })),
      [
        {
          id: "generation-1-1",
          componentId: "body",
          scrapId: "linen",
          position: 0,
        },
        {
          id: "generation-1-2",
          componentId: "closure",
          scrapId: "cotton",
          position: 1,
        },
      ],
    );
  });

  it("rejects an empty image key", () => {
    const assignments = planGeneration({
      creation,
      scraps: [linen, cotton],
      selections: [
        { componentId: "body", scrapId: "linen" },
        { componentId: "closure", scrapId: "cotton" },
      ],
    });

    assert.throws(
      () =>
        createGeneration({
          id: "generation-1",
          userId: "user-1",
          creation,
          imageKey: " ",
          assignments,
          createdAt: new Date(),
        }),
      /image is required/i,
    );
  });

  it("stores a trimmed custom title and falls back to an empty one", () => {
    const assignments = planGeneration({
      creation,
      scraps: [linen, cotton],
      selections: [
        { componentId: "body", scrapId: "linen" },
        { componentId: "closure", scrapId: "cotton" },
      ],
    });
    const base = {
      id: "generation-2",
      userId: "user-1",
      creation,
      imageKey: "generations/user-1/result.jpg",
      assignments,
      createdAt: new Date("2026-02-01T12:00:00.000Z"),
    };

    assert.equal(createGeneration({ ...base, title: "  Summer bag " }).title, "Summer bag");
    assert.equal(createGeneration({ ...base, title: "   " }).title, "");
    assert.equal(createGeneration(base).title, "");
  });

  it("rejects a title that is too long", () => {
    const assignments = planGeneration({
      creation,
      scraps: [linen, cotton],
      selections: [
        { componentId: "body", scrapId: "linen" },
        { componentId: "closure", scrapId: "cotton" },
      ],
    });

    assert.throws(
      () =>
        createGeneration({
          id: "generation-3",
          userId: "user-1",
          creation,
          imageKey: "generations/user-1/result.jpg",
          assignments,
          createdAt: new Date("2026-02-01T12:00:00.000Z"),
          title: "x".repeat(121),
        }),
      { code: "generation.titleTooLong" },
    );
  });
});

describe("groupByCreation", () => {
  function entry(id: string, creationId: string): { id: string; creationId: string } {
    return { id, creationId };
  }

  it("keeps generations of the same creation adjacent, newest group first", () => {
    // Input is newest first, as returned by the repository.
    const grouped = groupByCreation([
      entry("g1", "a"),
      entry("g2", "b"),
      entry("g3", "a"),
      entry("g4", "c"),
      entry("g5", "b"),
    ]);

    assert.deepEqual(
      grouped.map((item) => item.id),
      ["g1", "g3", "g2", "g5", "g4"],
    );
  });

  it("returns an empty list unchanged", () => {
    assert.deepEqual(groupByCreation([]), []);
  });
});
