"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { Locale } from "@/domain/user/locale";
import type { Messages } from "@/infrastructure/i18n/messages/index";
import {
  createTranslator,
  type Translator,
} from "@/infrastructure/i18n/translator";

type I18nValue = {
  locale: Locale;
  t: Translator;
};

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ locale, t: createTranslator(locale, messages) }),
    [locale, messages],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) {
    throw new Error("useI18n must be used inside <I18nProvider>");
  }
  return value;
}

export function useT(): Translator {
  return useI18n().t;
}
