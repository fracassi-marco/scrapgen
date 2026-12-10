import type { Metadata, Viewport } from "next";

import { I18nProvider } from "@/components/i18n-provider";
import {
  getLocaleMessages,
  getTranslator,
} from "@/infrastructure/i18n/server.ts";

import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return {
    title: {
      default: t("meta.title"),
      template: "%s · Scrapgen",
    },
    description: t("meta.description"),
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f2e8",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, messages } = await getLocaleMessages();

  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body>
        <I18nProvider locale={locale} messages={messages}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
