import type { DomainError } from "../../domain/shared/errors.ts";
import type { Locale } from "../../domain/user/locale.ts";
import type { MessageKey, Messages } from "./messages/index.ts";

type TranslationParams = Readonly<Record<string, string | number>>;

export type Translator = (key: MessageKey, params?: TranslationParams) => string;

const PLURAL_PATTERN =
  /\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/g;
const PLACEHOLDER_PATTERN = /\{(\w+)\}/g;

/**
 * Builds a translator for a locale. Messages support `{name}` placeholders and
 * a small ICU subset: `{count, plural, one {# item} other {# items}}`.
 */
export function createTranslator(
  locale: Locale,
  messages: Messages,
): Translator {
  const plurals = new Intl.PluralRules(locale);

  return (key, params = {}) => {
    const template = messages[key];
    return template
      .replace(PLURAL_PATTERN, (_match, name: string, one: string, other: string) => {
        const count = Number(params[name] ?? 0);
        const form = plurals.select(count) === "one" ? one : other;
        return form.replaceAll("#", String(count));
      })
      .replace(PLACEHOLDER_PATTERN, (match, name: string) =>
        name in params ? String(params[name]) : match,
      );
  };
}

export function translateDomainError(t: Translator, error: DomainError): string {
  return t(`error.${error.code}`, error.params);
}
