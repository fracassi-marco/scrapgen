import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createFabric } from "../../domain/fabric/fabric.ts";

const baseInput = {
  id: "fabric-1",
  userId: "user-1",
  name: "  Linen  ",
  description: "  Soft washed linen  ",
  color: "  Oat  ",
  imageKey: "fabrics/user-1/photo.jpg",
  createdAt: new Date("2026-01-10T10:00:00.000Z"),
};

describe("createFabric", () => {
  it("normalizes the text fields", () => {
    const fabric = createFabric(baseInput);

    assert.equal(fabric.name, "Linen");
    assert.equal(fabric.description, "Soft washed linen");
    assert.equal(fabric.color, "Oat");
    assert.equal(fabric.imageKey, baseInput.imageKey);
    assert.equal(fabric.createdAt, baseInput.createdAt);
  });

  it("allows empty optional fields", () => {
    const fabric = createFabric({
      ...baseInput,
      description: " ",
      color: "",
    });

    assert.equal(fabric.description, "");
    assert.equal(fabric.color, "");
  });

  it("rejects an empty name", () => {
    assert.throws(
      () => createFabric({ ...baseInput, name: "   " }),
      /Fabric name is required/,
    );
  });

  it("rejects a name longer than 120 characters", () => {
    assert.throws(
      () => createFabric({ ...baseInput, name: "a".repeat(121) }),
      /120 characters or fewer/,
    );
  });

  it("rejects a missing image key", () => {
    assert.throws(
      () => createFabric({ ...baseInput, imageKey: " " }),
      /image is required/i,
    );
  });

  it("rejects an empty owner id", () => {
    assert.throws(
      () => createFabric({ ...baseInput, userId: "" }),
      /owner/i,
    );
  });
});
