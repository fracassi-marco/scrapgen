import { Sparkles, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { GenerationCard } from "@/components/generation-card";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { groupByCreation } from "@/domain/generation/generation";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.gallery") };
}

export default async function GenerationsPage({
  searchParams,
}: {
  searchParams: Promise<{ creation?: string | string[] }>;
}) {
  const user = await requireUser();
  const t = await getTranslator();
  const { creation } = await searchParams;
  const creationFilter = typeof creation === "string" ? creation : undefined;
  const all = await useCases.listGenerations({ actor: user });
  const generations = groupByCreation(
    creationFilter
      ? all.filter((generation) => generation.creationId === creationFilter)
      : all,
  );
  const filterName = creationFilter ? generations[0]?.creationName : undefined;

  return (
    <>
      <PageHeader
        eyebrow={t("gallery.eyebrow")}
        title={t("gallery.title")}
        description={t("gallery.description")}
      >
        <Link href="/generate" className={buttonVariants()}>
          <Sparkles />
          {t("gallery.newStudy")}
        </Link>
      </PageHeader>

      {creationFilter ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted-foreground">
            {t("gallery.filter.showing", { name: filterName ?? "" })}
          </span>
          <Link
            href="/generations"
            className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" />
            {t("gallery.filter.clear")}
          </Link>
        </div>
      ) : null}

      {generations.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {generations.map((generation, index) => (
            <GenerationCard
              key={generation.id}
              generation={generation}
              priority={index === 0}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title={t("gallery.empty.title")}
          description={t("gallery.empty.description")}
          action={
            <Link href="/generate" className={buttonVariants()}>
              <Sparkles />
              {t("gallery.empty.action")}
            </Link>
          }
        />
      )}
    </>
  );
}
