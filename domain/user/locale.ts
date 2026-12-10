const SUPPORTED_LOCALES = ["en", "it"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

/** "browser" follows the Accept-Language header sent by the browser. */
export type LanguagePreference = Locale | "browser";

export const DEFAULT_LOCALE: Locale = "en";

function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  );
}

export function isLanguagePreference(
  value: unknown,
): value is LanguagePreference {
  return value === "browser" || isLocale(value);
}

/** Picks the best supported locale from an Accept-Language header. */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) {
    return DEFAULT_LOCALE;
  }

  const candidates = acceptLanguage
    .split(",")
    .map((entry, order) => parseLanguageRange(entry, order))
    .filter((range): range is LanguageRange => range !== null && range.quality > 0)
    .sort(
      (left, right) =>
        right.quality - left.quality || left.order - right.order,
    );

  for (const candidate of candidates) {
    const base = candidate.tag.split("-")[0];
    if (isLocale(base)) {
      return base;
    }
  }

  return DEFAULT_LOCALE;
}

export function resolveLocale(
  preference: LanguagePreference,
  acceptLanguage: string | null,
): Locale {
  return preference === "browser" ? negotiateLocale(acceptLanguage) : preference;
}

type LanguageRange = { tag: string; quality: number; order: number };

function parseLanguageRange(entry: string, order: number): LanguageRange | null {
  const [rawTag, ...parameters] = entry.split(";");
  const tag = rawTag?.trim().toLowerCase() ?? "";
  if (!tag) {
    return null;
  }

  let quality = 1;
  for (const parameter of parameters) {
    const [key, value] = parameter.split("=").map((part) => part.trim());
    if (key === "q" && value !== undefined) {
      const parsed = Number(value);
      quality = Number.isFinite(parsed) ? parsed : 0;
    }
  }

  return { tag, quality, order };
}
