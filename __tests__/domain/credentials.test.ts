import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  normalizeEmail,
  validateEmail,
  validatePassword,
} from "../../domain/auth/credentials.ts";
import { ValidationError } from "../../domain/shared/errors.ts";

function codeOf(action: () => unknown): string | undefined {
  try {
    action();
  } catch (error) {
    return error instanceof ValidationError ? error.code : "other";
  }
  return undefined;
}

describe("validatePassword", () => {
  it("accepts a password of at least 8 characters", () => {
    assert.doesNotThrow(() => validatePassword("12345678"));
  });

  it("rejects short passwords", () => {
    assert.equal(codeOf(() => validatePassword("1234567")), "auth.passwordTooShort");
  });

  it("rejects absurdly long passwords", () => {
    assert.equal(
      codeOf(() => validatePassword("a".repeat(129))),
      "auth.passwordTooLong",
    );
  });
});

describe("validateEmail", () => {
  it("returns the normalized email when valid", () => {
    assert.equal(normalizeEmail("  Dony@Example.COM "), "dony@example.com");
    assert.equal(validateEmail(" Dony@Example.COM "), "dony@example.com");
  });

  it("rejects malformed addresses", () => {
    for (const value of ["", "dony", "dony@", "@example.com", "a b@example.com", "dony@example", "a@@b.it"]) {
      assert.equal(codeOf(() => validateEmail(value)), "auth.emailInvalid", value);
    }
  });

  it("rejects addresses longer than 254 characters", () => {
    assert.equal(
      codeOf(() => validateEmail(`${"a".repeat(250)}@example.com`)),
      "auth.emailInvalid",
    );
  });
});
