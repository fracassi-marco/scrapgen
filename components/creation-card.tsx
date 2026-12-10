import { Pencil, Shapes, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Creation } from "@/domain/creation/creation";
import { formatDate, formatQuantity } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getLocale, getTranslator } from "@/infrastructure/i18n/server.ts";

export async function CreationCard({ creation }: { creation: Creation }) {
  const [t, locale] = await Promise.all([getTranslator(), getLocale()]);
  return (
    <Card className="relative h-full overflow-hidden transition-shadow focus-within:ring-2 focus-within:ring-ring/40 hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={imageUrl(creation.imageKey)}
          alt={creation.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className="object-contain"
        />
        <Link
          href={`/creations/${encodeURIComponent(creation.id)}/edit`}
          aria-label={t("common.edit")}
          title={t("common.edit")}
          className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full border border-border/60 bg-card/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-card"
        >
          <Pencil className="size-4" />
        </Link>
        <Link
          href={`/generate?creation=${encodeURIComponent(creation.id)}`}
          aria-label={t("creations.generate")}
          title={t("creations.generate")}
          className="absolute bottom-3 left-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Sparkles className="size-4" />
        </Link>
      </div>
      <CardContent className="p-4 sm:p-5 sm:pt-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-serif text-lg leading-tight">
            <Link
              href={`/creations/${encodeURIComponent(creation.id)}`}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {creation.name}
            </Link>
          </h2>
          <Badge variant="outline" className="shrink-0">
            <Shapes className="size-3" />
            {creation.components.length}
          </Badge>
        </div>
        {creation.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {creation.description}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {creation.components.map((component) => (
            <Badge key={component.id} variant="secondary" className="font-normal">
              {component.name}
            </Badge>
          ))}
        </div>
        {creation.materials.length > 0 ? (
          <div className="mt-3">
            <p className="text-xs font-medium text-muted-foreground">
              {t("creations.materials.card")}
            </p>
            <ul className="mt-1 space-y-0.5 text-sm">
              {creation.materials.map((material) => (
                <li key={material.id} className="flex justify-between gap-3">
                  <span className="min-w-0 truncate">{material.name}</span>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {formatQuantity(material.quantity, locale)}{" "}
                    {t(`creations.materials.unit.${material.unit}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <p className="mt-3 text-xs text-muted-foreground">
          {t("card.added", { date: formatDate(creation.createdAt, locale) })}
        </p>
      </CardContent>
    </Card>
  );
}
