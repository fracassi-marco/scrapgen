import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildImageKey,
  extensionForImage,
  isSafeImageKey,
} from "../../domain/shared/image-key.ts";

describe("image keys", () => {
  it("maps supported content types to extensions", () => {
    assert.equal(extensionForImage("image/jpeg"), "jpg");
    assert.equal(extensionForImage("image/png"), "png");
    assert.equal(extensionForImage("image/webp"), "webp");
  });

  it("rejects unsupported content types", () => {
    assert.throws(
      () => extensionForImage("image/gif"),
      /JPEG, PNG or WebP/,
    );
  });

  it("builds namespaced keys", () => {
    assert.equal(
      buildImageKey("scraps", "mock-user", "file-1", "image/png"),
      "scraps/mock-user/file-1.png",
    );
  });

  it("rejects path traversal in ids", () => {
    assert.throws(
      () => buildImageKey("creations", "../user", "file-1", "image/png"),
      /Invalid owner id/,
    );
    assert.throws(
      () => buildImageKey("creations", "mock-user", "../file", "image/png"),
      /Invalid file id/,
    );
  });

  it("accepts only safe storage keys", () => {
    assert.equal(isSafeImageKey("generations/mock-user/file-1.jpg"), true);
    assert.equal(isSafeImageKey("generations/mock-user/../secret.jpg"), false);
    assert.equal(isSafeImageKey("generations/mock user/file.jpg"), false);
    assert.equal(isSafeImageKey(""), false);
  });
});
