import { Ruler } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { CreationCard } from "@/components/creation-card";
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
import { CreationForm } from "./creation-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.creations") };
}

export default async function CreationsPage() {
  const user = await requireUser();
  const t = await getTranslator();
  const creations = await useCases.listCreations({ actor: user });

  return (
    <>
      <PageHeader
        eyebrow={t("creations.eyebrow")}
        title={t("nav.creations")}
        description={t("creations.description")}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)] lg:items-start">
        <section>
          {creations.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {creations.map((creation) => (
                <CreationCard key={creation.id} creation={creation} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Ruler}
              title={t("creations.empty.title")}
              description={t("creations.empty.description")}
            />
          )}
        </section>

        <aside className="lg:sticky lg:top-8">
          <Card>
            <CardHeader>
              <CardTitle>{t("creations.form.title")}</CardTitle>
              <CardDescription>
                {t("creations.form.description")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CreationForm />
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
