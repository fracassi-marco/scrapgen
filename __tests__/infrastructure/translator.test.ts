import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ValidationError } from "../../domain/shared/errors.ts";
import { getMessages } from "../../infrastructure/i18n/messages/index.ts";
import {
  createTranslator,
  translateDomainError,
} from "../../infrastructure/i18n/translator.ts";

describe("createTranslator", () => {
  it("interpolates placeholders", () => {
    const t = createTranslator("en", getMessages("en"));

    assert.equal(t("card.added", { date: "10 Jan 2026" }), "Added 10 Jan 2026");
  });

  it("selects plural forms per locale", () => {
    const en = createTranslator("en", getMessages("en"));
    const it = createTranslator("it", getMessages("it"));

    assert.equal(en("study.description", { date: "x", count: 1 }), "Generated x from 1 component.");
    assert.equal(en("study.description", { date: "x", count: 3 }), "Generated x from 3 components.");
    assert.equal(it("study.description", { date: "x", count: 1 }), "Generato il x da 1 componente.");
    assert.equal(it("study.description", { date: "x", count: 2 }), "Generato il x da 2 componenti.");
  });

  it("handles several plurals in one message", () => {
    const t = createTranslator("en", getMessages("en"));

    assert.equal(t("generate.counts", { creations: 1, scraps: 4 }), "1 creation · 4 scraps");
  });

  it("leaves unknown placeholders untouched", () => {
    const t = createTranslator("en", getMessages("en"));

    assert.equal(t("card.added"), "Added {date}");
  });
});

describe("translateDomainError", () => {
  it("translates the error code with its parameters", () => {
    const error = new ValidationError("scrap.nameTooLong", "too long", { max: 120 });

    assert.equal(
      translateDomainError(createTranslator("en", getMessages("en")), error),
      "Scrap name must be 120 characters or fewer.",
    );
    assert.equal(
      translateDomainError(createTranslator("it", getMessages("it")), error),
      "Il nome della stoffa può contenere al massimo 120 caratteri.",
    );
  });
});

describe("message catalogs", () => {
  it("define every key in every language", () => {
    const english = Object.keys(getMessages("en")).sort();

    assert.deepEqual(Object.keys(getMessages("it")).sort(), english);
  });
});
