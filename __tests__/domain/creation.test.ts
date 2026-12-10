import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createCreation,
  MATERIAL_UNITS,
  updateCreation,
} from "../../domain/creation/creation.ts";

const baseInput = {
  id: "creation-1",
  userId: "user-1",
  name: "  Everyday pouch  ",
  description: "  Zip pouch with a contrasting base  ",
  imageKey: "creations/user-1/photo.jpg",
  createdAt: new Date("2026-01-10T10:00:00.000Z"),
};

describe("createCreation", () => {
  it("keeps trimmed names and locations", () => {
    const creation = createCreation({
      ...baseInput,
      components: [
        { id: "c1", name: "  Body ", location: "  the large bottom part " },
        { id: "c2", name: "Head", location: "the flap on top" },
      ],
    });

    assert.equal(creation.name, "Everyday pouch");
    assert.deepEqual(
      creation.components.map((component) => [
        component.name,
        component.location,
        component.position,
      ]),
      [
        ["Body", "the large bottom part", 0],
        ["Head", "the flap on top", 1],
      ],
    );
  });

  it("does not need a location for a single component", () => {
    const creation = createCreation({
      ...baseInput,
      components: [{ id: "c1", name: "Body" }],
    });

    assert.equal(creation.components[0]?.location, "");
  });

  it("requires a location when there are several components", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components: [
            { id: "c1", name: "Body", location: "the bottom" },
            { id: "c2", name: "Head" },
          ],
        }),
      /where "Head" is/i,
    );
  });

  it("rejects overly long locations", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components: [
            { id: "c1", name: "Body", location: "x".repeat(161) },
          ],
        }),
      /160 characters/,
    );
  });

  it("rejects creations without components", () => {
    assert.throws(
      () => createCreation({ ...baseInput, components: [] }),
      /at least one component/i,
    );
  });

  it("rejects duplicate component names", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components: [
            { id: "c1", name: "Body", location: "the top" },
            { id: "c2", name: " body ", location: "the bottom" },
          ],
        }),
      /duplicate component/i,
    );
  });

  it("rejects more than three components", () => {
    const components = Array.from({ length: 4 }, (_, index) => ({
      id: `c${index}`,
      name: `Piece ${index + 1}`,
    }));

    assert.throws(
      () => createCreation({ ...baseInput, components }),
      /at most 3 components/i,
    );
  });
});

describe("creation materials", () => {
  const components = [{ id: "c1", name: "Body" }];

  it("defaults to no materials", () => {
    const creation = createCreation({ ...baseInput, components });
    assert.deepEqual(creation.materials, []);
  });

  it("keeps fabrics and accessories in order", () => {
    assert.deepEqual([...MATERIAL_UNITS], ["m2", "m", "pcs"]);

    const creation = createCreation({
      ...baseInput,
      components,
      materials: [
        { id: "m1", name: "  Main fabric ", quantity: 5, unit: "m2" },
        { id: "m2", name: "Buttons", quantity: 3, unit: "pcs" },
        { id: "m3", name: "Ribbon", quantity: 1.5, unit: "m" },
      ],
    });

    assert.deepEqual(creation.materials, [
      { id: "m1", name: "Main fabric", quantity: 5, unit: "m2", position: 0 },
      { id: "m2", name: "Buttons", quantity: 3, unit: "pcs", position: 1 },
      { id: "m3", name: "Ribbon", quantity: 1.5, unit: "m", position: 2 },
    ]);
  });

  it("requires a name", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components,
          materials: [{ id: "m1", name: " ", quantity: 1, unit: "pcs" }],
        }),
      /material .*needs a name/i,
    );
  });

  it("requires a positive finite quantity", () => {
    for (const quantity of [0, -2, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(
        () =>
          createCreation({
            ...baseInput,
            components,
            materials: [{ id: "m1", name: "Hooks", quantity, unit: "pcs" }],
          }),
        /quantity/i,
      );
    }
  });

  it("rejects fractional pieces", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components,
          materials: [{ id: "m1", name: "Hooks", quantity: 1.5, unit: "pcs" }],
        }),
      /whole number/i,
    );
  });

  it("rejects an unknown unit", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components,
          materials: [
            {
              id: "m1",
              name: "Hooks",
              quantity: 2,
              unit: "kg" as unknown as "pcs",
            },
          ],
        }),
      /unit/i,
    );
  });

  it("rejects more than twenty materials", () => {
    const materials = Array.from({ length: 21 }, (_, index) => ({
      id: `m${index}`,
      name: `Item ${index}`,
      quantity: 1,
      unit: "pcs" as const,
    }));
    assert.throws(
      () => createCreation({ ...baseInput, components, materials }),
      /at most 20 materials/i,
    );
  });
});

describe("updateCreation", () => {
  const creation = createCreation({
    ...baseInput,
    components: [
      { id: "c1", name: "Body", location: "the upper part" },
      { id: "c2", name: "Base", location: "the bottom" },
    ],
    materials: [{ id: "m1", name: "Fabric", quantity: 2, unit: "m2" }],
  });

  it("changes details, components and materials but keeps the image", () => {
    const updated = updateCreation(creation, {
      name: " Big pouch ",
      description: "Now bigger",
      components: [{ id: "c9", name: "Whole", location: "" }],
      materials: [{ id: "m9", name: "Zip", quantity: 1, unit: "pcs" }],
    });

    assert.equal(updated.id, creation.id);
    assert.equal(updated.imageKey, creation.imageKey);
    assert.equal(updated.createdAt, creation.createdAt);
    assert.equal(updated.name, "Big pouch");
    assert.equal(updated.description, "Now bigger");
    assert.deepEqual(updated.components, [
      { id: "c9", name: "Whole", location: "", position: 0 },
    ]);
    assert.deepEqual(updated.materials, [
      { id: "m9", name: "Zip", quantity: 1, unit: "pcs", position: 0 },
    ]);
  });

  it("validates like creation does", () => {
    assert.throws(
      () =>
        updateCreation(creation, {
          name: " ",
          description: "",
          components: creation.components,
          materials: [],
        }),
      /Creation name is required/,
    );
  });
});
