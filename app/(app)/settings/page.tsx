import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { getLocale, getTranslator } from "@/infrastructure/i18n/server.ts";
import { SettingsForm } from "./settings-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.settings") };
}

export default async function SettingsPage() {
  const user = await requireUser();
  const [t, locale, settings] = await Promise.all([
    getTranslator(),
    getLocale(),
    useCases.getUserSettings({ actor: user }),
  ]);

  return (
    <>
      <PageHeader
        eyebrow={t("settings.eyebrow")}
        title={t("nav.settings")}
        description={t("settings.description")}
      />

      <div className="max-w-xl">
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.language.title")}</CardTitle>
            <CardDescription>
              {t("settings.language.description")}{" "}
              {t("settings.language.current", {
                language: t(`settings.language.${locale}`),
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SettingsForm language={settings.language} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
