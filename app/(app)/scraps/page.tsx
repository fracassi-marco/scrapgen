import { Shirt } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { ScrapCard } from "@/components/scrap-card";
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
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { ScrapForm } from "./scrap-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.scraps") };
}

export default async function ScrapsPage() {
  const user = await requireUser();
  const t = await getTranslator();
  const scraps = await useCases.listScraps({ actor: user });

  return (
    <>
      <PageHeader
        eyebrow={t("scraps.eyebrow")}
        title={t("nav.scraps")}
        description={t("scraps.description")}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)] lg:items-start">
        <section>
          {scraps.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {scraps.map((scrap) => (
                <ScrapCard key={scrap.id} scrap={scrap} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Shirt}
              title={t("scraps.empty.title")}
              description={t("scraps.empty.description")}
            />
          )}
        </section>

        <aside className="lg:sticky lg:top-8">
          <Card>
            <CardHeader>
              <CardTitle>{t("scraps.form.title")}</CardTitle>
              <CardDescription>
                {t("scraps.form.description")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrapForm />
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
