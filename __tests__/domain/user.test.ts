import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { displayName } from "../../domain/user/user.ts";

describe("displayName", () => {
  it("uses the part of the email before the @", () => {
    assert.equal(displayName({ id: "1", email: "marco@qomodo.me" }), "marco");
  });
});
