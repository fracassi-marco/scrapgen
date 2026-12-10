import { Images, Shapes, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Creation } from "@/domain/creation/creation";
import { formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getLocale, getTranslator } from "@/infrastructure/i18n/server.ts";

export async function CreationCard({ creation }: { creation: Creation }) {
  const [t, locale] = await Promise.all([getTranslator(), getLocale()]);
  return (
    <Card className="h-full overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={imageUrl(creation.imageKey)}
          alt={creation.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className="object-contain"
        />
      </div>
      <CardContent className="p-4 sm:p-5 sm:pt-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-serif text-lg leading-tight">{creation.name}</h2>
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
        <p className="mt-3 text-xs text-muted-foreground">
          {t("card.added", { date: formatDate(creation.createdAt, locale) })}
        </p>
        <Link
          href={`/generations?creation=${encodeURIComponent(creation.id)}`}
          className={buttonVariants({
            size: "sm",
            variant: "outline",
            className: "mt-4 w-full",
          })}
        >
          <Images />
          {t("creations.viewStudies")}
        </Link>
        <Link
          href={`/generate?creation=${encodeURIComponent(creation.id)}`}
          className={buttonVariants({ size: "sm", className: "mt-2 w-full" })}
        >
          <Sparkles />
          {t("creations.generate")}
        </Link>
      </CardContent>
    </Card>
  );
}
