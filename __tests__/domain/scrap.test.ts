import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createScrap,
  SCRAP_STATUSES,
  updateScrap,
} from "../../domain/scrap/scrap.ts";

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

describe("scrap status", () => {
  it("defaults to available", () => {
    assert.equal(createScrap(baseInput).status, "available");
  });

  it("accepts every supported status", () => {
    assert.deepEqual([...SCRAP_STATUSES], [
      "available",
      "low",
      "finished",
      "incoming",
    ]);
    for (const status of SCRAP_STATUSES) {
      assert.equal(createScrap({ ...baseInput, status }).status, status);
    }
  });

  it("rejects an unknown status", () => {
    assert.throws(
      () =>
        createScrap({
          ...baseInput,
          // Deliberately invalid value coming from an untrusted boundary.
          status: "lost" as unknown as "available",
        }),
      /status/i,
    );
  });
});

describe("updateScrap", () => {
  const scrap = createScrap({ ...baseInput, status: "low" });

  it("replaces the editable fields and keeps identity and image", () => {
    const updated = updateScrap(scrap, {
      name: "  Dark linen ",
      description: " Arrives in a week ",
      color: "Navy",
      status: "incoming",
    });

    assert.equal(updated.id, scrap.id);
    assert.equal(updated.userId, scrap.userId);
    assert.equal(updated.imageKey, scrap.imageKey);
    assert.equal(updated.createdAt, scrap.createdAt);
    assert.equal(updated.name, "Dark linen");
    assert.equal(updated.description, "Arrives in a week");
    assert.equal(updated.color, "Navy");
    assert.equal(updated.status, "incoming");
  });

  it("applies the same validation as creation", () => {
    assert.throws(
      () =>
        updateScrap(scrap, {
          name: " ",
          description: "",
          color: "",
          status: "available",
        }),
      /Scrap name is required/,
    );
  });
});
