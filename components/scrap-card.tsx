import { Pencil } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Scrap, ScrapStatus } from "@/domain/scrap/scrap";
import { formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getLocale, getTranslator } from "@/infrastructure/i18n/server.ts";

const statusVariants: Record<ScrapStatus, "default" | "accent" | "outline" | "secondary"> = {
  available: "default",
  low: "accent",
  finished: "outline",
  incoming: "secondary",
};

export async function ScrapCard({ scrap }: { scrap: Scrap }) {
  const [t, locale] = await Promise.all([getTranslator(), getLocale()]);
  return (
    <Card className="h-full overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={imageUrl(scrap.imageKey)}
          alt={scrap.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className={
            scrap.status === "finished"
              ? "object-cover opacity-60 grayscale"
              : "object-cover"
          }
        />
        <Badge
          variant={statusVariants[scrap.status]}
          className="absolute top-3 left-3 border-border/60 shadow-sm"
        >
          {t(`scraps.status.${scrap.status}`)}
        </Badge>
        <Link
          href={`/scraps/${encodeURIComponent(scrap.id)}`}
          aria-label={t("common.edit")}
          title={t("common.edit")}
          className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full border border-border/60 bg-card/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-card"
        >
          <Pencil className="size-4" />
        </Link>
      </div>
      <CardContent className="p-4 sm:p-5 sm:pt-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-serif text-lg leading-tight">{scrap.name}</h2>
          {scrap.color ? (
            <Badge variant="accent" className="shrink-0">
              {scrap.color}
            </Badge>
          ) : null}
        </div>
        {scrap.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {scrap.description}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-muted-foreground">
          {t("card.added", { date: formatDate(scrap.createdAt, locale) })}
        </p>
      </CardContent>
    </Card>
  );
}
