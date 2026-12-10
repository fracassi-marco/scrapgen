import type { Locale } from "../../../domain/user/locale.ts";
import { en, type MessageKey } from "./en.ts";
import { it } from "./it.ts";

export type Messages = Readonly<Record<MessageKey, string>>;
export type { MessageKey };

const catalogs: Readonly<Record<Locale, Messages>> = { en, it };

export function getMessages(locale: Locale): Messages {
  return catalogs[locale];
}
