import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createScrap } from "../../domain/scrap/scrap.ts";

const baseInput = {
  id: "scrap-1",
  userId: "user-1",
  name: "  Linen  ",
  description: "  Soft washed linen  ",
  color: "  Oat  ",
  imageKey: "scraps/user-1/photo.jpg",
  createdAt: new Date("2026-01-10T10:00:00.000Z"),
};

describe("createScrap", () => {
  it("normalizes the text fields", () => {
    const scrap = createScrap(baseInput);

    assert.equal(scrap.name, "Linen");
    assert.equal(scrap.description, "Soft washed linen");
    assert.equal(scrap.color, "Oat");
    assert.equal(scrap.imageKey, baseInput.imageKey);
    assert.equal(scrap.createdAt, baseInput.createdAt);
  });

  it("allows empty optional fields", () => {
    const scrap = createScrap({
      ...baseInput,
      description: " ",
      color: "",
    });

    assert.equal(scrap.description, "");
    assert.equal(scrap.color, "");
  });

  it("rejects an empty name", () => {
    assert.throws(
      () => createScrap({ ...baseInput, name: "   " }),
      /Scrap name is required/,
    );
  });

  it("rejects a name longer than 120 characters", () => {
    assert.throws(
      () => createScrap({ ...baseInput, name: "a".repeat(121) }),
      /120 characters or fewer/,
    );
  });

  it("rejects a missing image key", () => {
    assert.throws(
      () => createScrap({ ...baseInput, imageKey: " " }),
      /image is required/i,
    );
  });

  it("rejects an empty owner id", () => {
    assert.throws(
      () => createScrap({ ...baseInput, userId: "" }),
      /owner/i,
    );
  });
});
