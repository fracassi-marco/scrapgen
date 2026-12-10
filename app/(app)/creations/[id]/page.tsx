import { ArrowLeft, Pencil, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteIconButton } from "@/components/delete-icon-button";
import { EmptyState } from "@/components/empty-state";
import { GenerationCard } from "@/components/generation-card";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NotFoundError } from "@/domain/shared/errors";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { getLocale, getTranslator } from "@/infrastructure/i18n/server.ts";
import { formatQuantity } from "@/lib/format";
import { imageUrl } from "@/lib/images";

import { deleteCreationAction } from "../actions.ts";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.creations") };
}

export default async function CreationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const [t, locale] = await Promise.all([getTranslator(), getLocale()]);
  const { id } = await params;

  let creation;
  try {
    creation = await useCases.getCreation({ actor: user, creationId: id });
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  const generations = (await useCases.listGenerations({ actor: user })).filter(
    (generation) => generation.creationId === creation.id,
  );
  const generateHref = `/generate?creation=${encodeURIComponent(creation.id)}`;

  return (
    <>
      <PageHeader
        eyebrow={t("creations.detail.eyebrow")}
        title={creation.name}
        description={creation.description || undefined}
      >
        <Link
          href="/creations"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft />
          {t("common.back")}
        </Link>
        <Link
          href={`/creations/${encodeURIComponent(creation.id)}/edit`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Pencil />
          {t("common.edit")}
        </Link>
        <Link href={generateHref} className={buttonVariants({ size: "sm" })}>
          <Sparkles />
          {t("creations.generate")}
        </Link>
        <DeleteIconButton
          action={deleteCreationAction.bind(null, creation.id)}
          confirmLabel={t("creations.delete.confirm")}
          pendingLabel={t("creations.delete.pending")}
        />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <Card className="overflow-hidden lg:sticky lg:top-8">
          <div className="relative aspect-[4/3] bg-muted">
            <Image
              src={imageUrl(creation.imageKey)}
              alt={creation.name}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              unoptimized
              className="object-contain"
            />
          </div>
          <CardContent className="space-y-5 p-5 sm:p-6">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                {t("creations.detail.pieces")}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {creation.components.map((component) => (
                  <Badge
                    key={component.id}
                    variant="secondary"
                    className="font-normal"
                  >
                    {component.name}
                  </Badge>
                ))}
              </div>
            </div>

            {creation.materials.length > 0 ? (
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {t("creations.materials.card")}
                </p>
                <ul className="mt-2 space-y-1 text-sm">
                  {creation.materials.map((material) => (
                    <li
                      key={material.id}
                      className="flex justify-between gap-3 border-b border-border/60 pb-1 last:border-b-0"
                    >
                      <span className="min-w-0">{material.name}</span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">
                        {formatQuantity(material.quantity, locale)}{" "}
                        {t(`creations.materials.unit.${material.unit}`)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <section>
          <h2 className="font-serif text-2xl leading-tight">
            {t("creations.detail.studies")}
          </h2>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">
            {t("creations.detail.studiesDescription")}
          </p>
          {generations.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {generations.map((generation) => (
                <GenerationCard key={generation.id} generation={generation} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Sparkles}
              title={t("creations.detail.emptyTitle")}
              description={t("creations.detail.emptyDescription")}
              action={
                <Link href={generateHref} className={buttonVariants()}>
                  <Sparkles />
                  {t("creations.generate")}
                </Link>
              }
            />
          )}
        </section>
      </div>
    </>
  );
}
