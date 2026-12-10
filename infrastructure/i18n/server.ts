import { headers } from "next/headers";
import { cache } from "react";

import {
  resolveLocale,
  type LanguagePreference,
  type Locale,
} from "../../domain/user/locale.ts";
import { getCurrentUser } from "../auth/session.ts";
import { services, useCases } from "../container.ts";
import { getMessages, type Messages } from "./messages/index.ts";
import { createTranslator, type Translator } from "./translator.ts";

/**
 * The locale for the current request: the signed-in user's saved preference,
 * falling back to the browser language (Accept-Language).
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const acceptLanguage = (await headers()).get("accept-language");
  const user = await getCurrentUser();

  let preference: LanguagePreference = "browser";
  if (user) {
    try {
      preference = (await useCases.getUserSettings({ actor: user })).language;
    } catch (error) {
      services.logger.warn(
        { userId: user.id, error },
        "could not load user settings, using browser language",
      );
    }
  }

  return resolveLocale(preference, acceptLanguage);
});

export async function getTranslator(): Promise<Translator> {
  const locale = await getLocale();
  return createTranslator(locale, getMessages(locale));
}

export async function getLocaleMessages(): Promise<{
  locale: Locale;
  messages: Messages;
}> {
  const locale = await getLocale();
  return { locale, messages: getMessages(locale) };
}
