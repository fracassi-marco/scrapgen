import {
  ArrowLeft,
  Download,
  Layers3,
  Scissors,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { generationTitle } from "@/domain/generation/generation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NotFoundError } from "@/domain/shared/errors";
import { formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { getLocale, getTranslator } from "@/infrastructure/i18n/server.ts";

export default async function GenerationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const [t, locale] = await Promise.all([getTranslator(), getLocale()]);
  const { id } = await params;

  let generation;
  try {
    generation = await useCases.getGeneration({
      actor: user,
      generationId: id,
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  return (
    <>
      <PageHeader
        eyebrow={t("study.eyebrow")}
        title={generationTitle(generation)}
        description={t("study.description", {
          date: formatDate(generation.createdAt, locale),
          count: generation.components.length,
        })}
      >
        <Link
          href="/generations"
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowLeft />
          {t("nav.gallery")}
        </Link>
        <Link href="/generate" className={buttonVariants()}>
          <Sparkles />
          {t("gallery.newStudy")}
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.8fr)] lg:items-start">
        <Card className="overflow-hidden">
          <Image
            src={imageUrl(generation.imageKey)}
            alt={t("card.generationAlt", { name: generationTitle(generation) })}
            width={1200}
            height={1200}
            sizes="(max-width: 1024px) 100vw, 65vw"
            priority
            loading="eager"
            unoptimized
            className="h-auto w-full"
          />
        </Card>

        <div className="space-y-4 lg:sticky lg:top-8">
          {generation.creationImageKey ? (
            <Card className="overflow-hidden">
              <div className="relative aspect-[4/3] bg-muted">
                <Image
                  src={imageUrl(generation.creationImageKey)}
                  alt={t("card.originalAlt", { name: generationTitle(generation) })}
                  fill
                  sizes="(max-width: 1024px) 100vw, 35vw"
                  unoptimized
                  className="object-contain"
                />
              </div>
              <CardContent className="p-3 text-xs text-muted-foreground">
                {t("study.original")}
              </CardContent>
            </Card>
          ) : null}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers3 className="size-4 text-primary" />
                {t("study.recipe.title")}
              </CardTitle>
              <CardDescription>
                {t("study.recipe.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {generation.components.map((component, index) => (
                <div
                  key={component.id}
                  className="flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-2.5"
                >
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image
                      src={imageUrl(component.scrapImageKey)}
                      alt=""
                      fill
                      sizes="44px"
                      unoptimized
                      className="object-cover"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                      <span className="flex size-4 items-center justify-center rounded-full bg-secondary text-[9px] text-secondary-foreground">
                        {index + 1}
                      </span>
                      {component.componentName}
                    </p>
                    <p className="mt-1 truncate text-sm font-medium">
                      {component.scrapName}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-card/70">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Scissors className="size-4 text-primary" />
                {t("study.details.title")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <Row label={t("study.details.creation")} value={generation.creationName} />
              <Row
                label={t("study.details.components")}
                value={String(generation.components.length)}
              />
              <Row
                label={t("study.details.created")}
                value={formatDate(generation.createdAt, locale)}
              />
              <Row
                label={t("study.details.source")}
                value={t("study.details.sourceValue")}
              />
            </CardContent>
          </Card>

          <a
            href={imageUrl(generation.imageKey)}
            download={`${generationTitle(generation)}.jpg`}
            className={buttonVariants({
              variant: "outline",
              className: "w-full",
            })}
          >
            <Download />
            {t("study.download")}
          </a>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline">{t("study.badge.private")}</Badge>
            <Badge variant="outline">{t("study.badge.mock")}</Badge>
          </div>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate font-medium">{value}</span>
    </div>
  );
}
