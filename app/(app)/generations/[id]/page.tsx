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

export default async function GenerationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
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
        eyebrow="Fabric study"
        title={generation.patternName}
        description={`Generated ${formatDate(generation.createdAt)} from ${generation.components.length} ${
          generation.components.length === 1 ? "component" : "components"
        }.`}
      >
        <Link
          href="/generations"
          className={buttonVariants({ variant: "outline" })}
        >
          <ArrowLeft />
          Gallery
        </Link>
        <Link href="/generate" className={buttonVariants()}>
          <Sparkles />
          New study
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.8fr)] lg:items-start">
        <Card className="overflow-hidden">
          <Image
            src={imageUrl(generation.imageKey)}
            alt={`Fabric study for ${generation.patternName}`}
            width={1200}
            height={1414}
            sizes="(max-width: 1024px) 100vw, 65vw"
            priority
            loading="eager"
            unoptimized
            className="h-auto w-full"
          />
        </Card>

        <div className="space-y-4 lg:sticky lg:top-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers3 className="size-4 text-primary" />
                Fabric recipe
              </CardTitle>
              <CardDescription>
                One fabric was applied to each component area.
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
                      src={imageUrl(component.fabricImageKey)}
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
                      {component.fabricName}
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
                Study details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <Row label="Pattern" value={generation.patternName} />
              <Row
                label="Components"
                value={String(generation.components.length)}
              />
              <Row label="Created" value={formatDate(generation.createdAt)} />
              <Row label="Source" value="Local compositor" />
            </CardContent>
          </Card>

          <a
            href={imageUrl(generation.imageKey)}
            download={`${generation.patternName}.jpg`}
            className={buttonVariants({
              variant: "outline",
              className: "w-full",
            })}
          >
            <Download />
            Download image
          </a>

          <div className="flex flex-wrap gap-1.5">
            <Badge variant="outline">Private to your studio</Badge>
            <Badge variant="outline">Mock account</Badge>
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
