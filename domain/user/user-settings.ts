import type { LanguagePreference } from "./locale.ts";

export type UserSettings = Readonly<{
  userId: string;
  language: LanguagePreference;
}>;

export function defaultUserSettings(userId: string): UserSettings {
  return { userId, language: "browser" };
}
