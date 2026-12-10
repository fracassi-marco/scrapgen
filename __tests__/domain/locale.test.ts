import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_LOCALE,
  isLanguagePreference,
  negotiateLocale,
  resolveLocale,
} from "../../domain/user/locale.ts";

describe("negotiateLocale", () => {
  it("falls back to the default locale without a header", () => {
    assert.equal(negotiateLocale(null), DEFAULT_LOCALE);
    assert.equal(negotiateLocale(""), DEFAULT_LOCALE);
  });

  it("matches a regional tag to its base language", () => {
    assert.equal(negotiateLocale("it-IT,it;q=0.9"), "it");
  });

  it("honours quality values", () => {
    assert.equal(negotiateLocale("en;q=0.4,it;q=0.8"), "it");
    assert.equal(negotiateLocale("it;q=0.3,en-GB;q=0.7"), "en");
  });

  it("skips unsupported languages", () => {
    assert.equal(negotiateLocale("fr-FR,de;q=0.9,it;q=0.5"), "it");
  });

  it("ignores languages explicitly refused", () => {
    assert.equal(negotiateLocale("it;q=0,en;q=0.1"), "en");
  });

  it("returns the default for wildcards or unsupported lists", () => {
    assert.equal(negotiateLocale("*"), DEFAULT_LOCALE);
    assert.equal(negotiateLocale("fr,de"), DEFAULT_LOCALE);
  });

  it("is case insensitive", () => {
    assert.equal(negotiateLocale("IT-it"), "it");
  });
});

describe("resolveLocale", () => {
  it("uses the browser language when the preference is browser", () => {
    assert.equal(resolveLocale("browser", "it-IT"), "it");
  });

  it("uses the explicit preference over the browser language", () => {
    assert.equal(resolveLocale("en", "it-IT"), "en");
    assert.equal(resolveLocale("it", "en-US"), "it");
  });
});

describe("isLanguagePreference", () => {
  it("accepts supported preferences", () => {
    assert.equal(isLanguagePreference("browser"), true);
    assert.equal(isLanguagePreference("en"), true);
    assert.equal(isLanguagePreference("it"), true);
  });

  it("rejects anything else", () => {
    assert.equal(isLanguagePreference("fr"), false);
    assert.equal(isLanguagePreference(""), false);
    assert.equal(isLanguagePreference(42), false);
    assert.equal(isLanguagePreference(null), false);
  });
});
