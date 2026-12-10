import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createCreation } from "../../domain/creation/creation.ts";
import { createScrap } from "../../domain/scrap/scrap.ts";
import {
  DomainError,
  NotFoundError,
  ValidationError,
} from "../../domain/shared/errors.ts";

function captureError(action: () => unknown): DomainError {
  try {
    action();
  } catch (error) {
    if (error instanceof DomainError) {
      return error;
    }
    throw error;
  }
  throw new Error("expected a domain error");
}

describe("domain errors", () => {
  it("carry a translatable code and parameters", () => {
    const error = new ValidationError("scrap.nameTooLong", "Too long.", {
      max: 120,
    });

    assert.equal(error.code, "scrap.nameTooLong");
    assert.deepEqual(error.params, { max: 120 });
    assert.equal(error.message, "Too long.");
    assert.equal(error.name, "ValidationError");
    assert.ok(error instanceof DomainError);
  });

  it("default to empty parameters", () => {
    const error = new NotFoundError("creation.notFound", "Creation not found.");

    assert.deepEqual(error.params, {});
    assert.equal(error.name, "NotFoundError");
  });

  it("are raised with codes by the entities", () => {
    const scrapError = captureError(() =>
      createScrap({
        id: "scrap-1",
        userId: "user-1",
        name: "a".repeat(121),
        description: "",
        color: "",
        imageKey: "scraps/user-1/a.jpg",
        createdAt: new Date(),
      }),
    );
    assert.equal(scrapError.code, "scrap.nameTooLong");
    assert.deepEqual(scrapError.params, { max: 120 });

    const creationError = captureError(() =>
      createCreation({
        id: "creation-1",
        userId: "user-1",
        name: "Pouch",
        description: "",
        imageKey: "creations/user-1/a.jpg",
        components: [
          { id: "c-1", name: "Body", location: "the top" },
          { id: "c-2", name: "body", location: "the bottom" },
        ],
        createdAt: new Date(),
      }),
    );
    assert.equal(creationError.code, "creation.duplicateComponentName");
    assert.deepEqual(creationError.params, { name: "body" });
  });
});
