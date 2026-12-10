import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createCreation } from "../../domain/creation/creation.ts";

const baseInput = {
  id: "creation-1",
  userId: "user-1",
  name: "  Everyday pouch  ",
  description: "  Zip pouch with a contrasting base  ",
  imageKey: "creations/user-1/photo.jpg",
  createdAt: new Date("2026-01-10T10:00:00.000Z"),
};

describe("createCreation", () => {
  it("distributes default regions in horizontal bands", () => {
    const creation = createCreation({
      ...baseInput,
      components: [
        { id: "c1", name: "Body" },
        { id: "c2", name: "Base" },
        { id: "c3", name: "Zip pull" },
      ],
    });

    assert.equal(creation.name, "Everyday pouch");
    assert.equal(creation.components.length, 3);
    assert.deepEqual(
      creation.components.map((component) => component.region),
      [
        { x: 0, y: 0, width: 1, height: 1 / 3 },
        { x: 0, y: 1 / 3, width: 1, height: 1 / 3 },
        { x: 0, y: 2 / 3, width: 1, height: 1 / 3 },
      ],
    );
    assert.deepEqual(
      creation.components.map((component) => component.position),
      [0, 1, 2],
    );
  });

  it("uses the full image for a single component", () => {
    const creation = createCreation({
      ...baseInput,
      components: [{ id: "c1", name: "Body" }],
    });

    assert.deepEqual(creation.components[0]?.region, {
      x: 0,
      y: 0,
      width: 1,
      height: 1,
    });
  });

  it("keeps explicit regions and trims component names", () => {
    const creation = createCreation({
      ...baseInput,
      components: [
        {
          id: "c1",
          name: "  Body ",
          region: { x: 0.1, y: 0.2, width: 0.5, height: 0.6 },
        },
      ],
    });

    assert.equal(creation.components[0]?.name, "Body");
    assert.deepEqual(creation.components[0]?.region, {
      x: 0.1,
      y: 0.2,
      width: 0.5,
      height: 0.6,
    });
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
            { id: "c1", name: "Body" },
            { id: "c2", name: " body " },
          ],
        }),
      /duplicate component/i,
    );
  });

  it("rejects incomplete regions", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components: [
            {
              id: "c1",
              name: "Body",
              region: { x: 0.1, y: 0.2, width: 0.5 },
            },
          ],
        }),
      /complete area/i,
    );
  });

  it("rejects regions outside the image", () => {
    assert.throws(
      () =>
        createCreation({
          ...baseInput,
          components: [
            {
              id: "c1",
              name: "Body",
              region: { x: 0.6, y: 0.1, width: 0.5, height: 0.5 },
            },
          ],
        }),
      /inside the creation image/i,
    );
  });

  it("rejects more than eight components", () => {
    const components = Array.from({ length: 9 }, (_, index) => ({
      id: `c${index}`,
      name: `Piece ${index + 1}`,
    }));

    assert.throws(
      () => createCreation({ ...baseInput, components }),
      /at most 8 components/i,
    );
  });
});
