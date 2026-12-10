import { ImageIcon, Ruler, Shirt, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { GenerateForm } from "./generate-form.tsx";
import type {
  GenerateScrapOption,
  GenerateCreationOption,
} from "./types.ts";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.generate") };
}

export default async function GeneratePage({
  searchParams,
}: {
  searchParams: Promise<{ creation?: string | string[] }>;
}) {
  const user = await requireUser();
  const t = await getTranslator();
  const { creation: requested } = await searchParams;
  const initialCreationId = typeof requested === "string" ? requested : undefined;
  const [creations, scraps] = await Promise.all([
    useCases.listCreations({ actor: user }),
    useCases.listScraps({ actor: user }),
  ]);

  const creationOptions: GenerateCreationOption[] = creations.map((creation) => ({
    id: creation.id,
    name: creation.name,
    imageKey: creation.imageKey,
    components: creation.components.map((component) => ({
      id: component.id,
      name: component.name,
    })),
  }));

  const scrapOptions: GenerateScrapOption[] = scraps.map((scrap) => ({
    id: scrap.id,
    name: scrap.name,
    color: scrap.color,
    status: scrap.status,
    imageKey: scrap.imageKey,
  }));

  const missingScraps = scraps.length === 0;
  const missingCreations = creations.length === 0;

  return (
    <>
      <PageHeader
        eyebrow={t("generate.eyebrow")}
        title={t("generate.title")}
        description={t("generate.description")}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" />
          {t("generate.counts", {
            creations: creations.length,
            scraps: scraps.length,
          })}
        </span>
      </PageHeader>

      {missingScraps || missingCreations ? (
        <div className="grid gap-4 md:grid-cols-2">
          {missingScraps ? (
            <EmptyState
              icon={Shirt}
              title={t("generate.missingScrap.title")}
              description={t("generate.missingScrap.description")}
              action={
                <Link href="/scraps" className={buttonVariants()}>
                  <Shirt />
                  {t("generate.missingScrap.action")}
                </Link>
              }
            />
          ) : null}
          {missingCreations ? (
            <EmptyState
              icon={Ruler}
              title={t("generate.missingCreation.title")}
              description={t("generate.missingCreation.description")}
              action={
                <Link href="/creations" className={buttonVariants()}>
                  <Ruler />
                  {t("generate.missingCreation.action")}
                </Link>
              }
            />
          ) : null}
        </div>
      ) : (
        <GenerateForm
          creations={creationOptions}
          scraps={scrapOptions}
          initialCreationId={initialCreationId}
        />
      )}

      {creations.length === 0 && scraps.length === 0 ? (
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ImageIcon className="size-3.5" />
          {t("generate.privateNote")}
        </div>
      ) : null}
    </>
  );
}
