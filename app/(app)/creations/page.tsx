import { Plus, Ruler } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { CreationCard } from "@/components/creation-card";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";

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
      >
        <Link href="/creations/new" className={buttonVariants({ size: "sm" })}>
          <Plus />
          {t("creations.form.submit")}
        </Link>
      </PageHeader>

      {creations.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
    </>
  );
}
