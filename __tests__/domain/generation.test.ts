import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Fabric } from "../../domain/fabric/fabric.ts";
import {
  createGeneration,
  planGeneration,
} from "../../domain/generation/generation.ts";
import { createPattern } from "../../domain/pattern/pattern.ts";

const pattern = createPattern({
  id: "pattern-1",
  userId: "user-1",
  name: "Pouch",
  description: "",
  imageKey: "patterns/user-1/pouch.jpg",
  components: [
    { id: "body", name: "Body" },
    { id: "closure", name: "Closure" },
  ],
  createdAt: new Date("2026-01-10T10:00:00.000Z"),
});

function fabric(id: string, userId: string): Fabric {
  return {
    id,
    userId,
    name: `Fabric ${id}`,
    description: "",
    color: "Blue",
    imageKey: `fabrics/${userId}/${id}.jpg`,
    createdAt: new Date("2026-01-10T10:00:00.000Z"),
  };
}

const linen = fabric("linen", "user-1");
const cotton = fabric("cotton", "user-1");

describe("planGeneration", () => {
  it("returns one assignment per component in pattern order", () => {
    const assignments = planGeneration({
      pattern,
      fabrics: [cotton, linen],
      selections: [
        { componentId: "closure", fabricId: "cotton" },
        { componentId: "body", fabricId: "linen" },
      ],
    });

    assert.deepEqual(
      assignments.map((assignment) => ({
        component: assignment.component.name,
        fabric: assignment.fabric.name,
      })),
      [
        { component: "Body", fabric: "Fabric linen" },
        { component: "Closure", fabric: "Fabric cotton" },
      ],
    );
  });

  it("rejects a missing component selection", () => {
    assert.throws(
      () =>
        planGeneration({
          pattern,
          fabrics: [linen],
          selections: [{ componentId: "body", fabricId: "linen" }],
        }),
      /every component/i,
    );
  });

  it("rejects duplicate component selections", () => {
    assert.throws(
      () =>
        planGeneration({
          pattern,
          fabrics: [linen, cotton],
          selections: [
            { componentId: "body", fabricId: "linen" },
            { componentId: "body", fabricId: "cotton" },
            { componentId: "closure", fabricId: "linen" },
          ],
        }),
      /more than once/i,
    );
  });

  it("rejects an unknown component", () => {
    assert.throws(
      () =>
        planGeneration({
          pattern,
          fabrics: [linen],
          selections: [
            { componentId: "body", fabricId: "linen" },
            { componentId: "ghost", fabricId: "linen" },
          ],
        }),
      /unknown pattern component/i,
    );
  });

  it("rejects a fabric outside the catalog", () => {
    assert.throws(
      () =>
        planGeneration({
          pattern,
          fabrics: [linen],
          selections: [
            { componentId: "body", fabricId: "linen" },
            { componentId: "closure", fabricId: "missing" },
          ],
        }),
      /not in your catalog/i,
    );
  });

  it("rejects a fabric owned by another workshop", () => {
    assert.throws(
      () =>
        planGeneration({
          pattern,
          fabrics: [linen, fabric("foreign", "user-2")],
          selections: [
            { componentId: "body", fabricId: "linen" },
            { componentId: "closure", fabricId: "foreign" },
          ],
        }),
      /does not belong/i,
    );
  });
});

describe("createGeneration", () => {
  it("snapshots pattern and fabric data", () => {
    const assignments = planGeneration({
      pattern,
      fabrics: [linen, cotton],
      selections: [
        { componentId: "body", fabricId: "linen" },
        { componentId: "closure", fabricId: "cotton" },
      ],
    });

    const generation = createGeneration({
      id: "generation-1",
      userId: "user-1",
      pattern,
      imageKey: "generations/user-1/result.jpg",
      assignments,
      createdAt: new Date("2026-02-01T12:00:00.000Z"),
    });

    assert.equal(generation.patternName, "Pouch");
    assert.equal(generation.components.length, 2);
    assert.deepEqual(
      generation.components.map((component) => ({
        id: component.id,
        componentId: component.componentId,
        fabricId: component.fabricId,
        position: component.position,
      })),
      [
        {
          id: "generation-1-1",
          componentId: "body",
          fabricId: "linen",
          position: 0,
        },
        {
          id: "generation-1-2",
          componentId: "closure",
          fabricId: "cotton",
          position: 1,
        },
      ],
    );
  });

  it("rejects an empty image key", () => {
    const assignments = planGeneration({
      pattern,
      fabrics: [linen, cotton],
      selections: [
        { componentId: "body", fabricId: "linen" },
        { componentId: "closure", fabricId: "cotton" },
      ],
    });

    assert.throws(
      () =>
        createGeneration({
          id: "generation-1",
          userId: "user-1",
          pattern,
          imageKey: " ",
          assignments,
          createdAt: new Date(),
        }),
      /image is required/i,
    );
  });
});
