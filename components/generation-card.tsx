import { Layers3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  generationTitle,
  type Generation,
} from "@/domain/generation/generation";
import { formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getLocale, getTranslator } from "@/infrastructure/i18n/server.ts";

export async function GenerationCard({
  generation,
  priority = false,
}: {
  generation: Generation;
  priority?: boolean;
}) {
  const [t, locale] = await Promise.all([getTranslator(), getLocale()]);
  return (
    <Link
      href={`/generations/${generation.id}`}
      className="group block focus-visible:outline-none"
    >
      <Card className="h-full overflow-hidden transition-shadow group-focus-visible:ring-2 group-focus-visible:ring-ring/40 group-hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#efe8db]">
          <Image
            src={imageUrl(generation.imageKey)}
            alt={t("card.generationAlt", { name: generationTitle(generation) })}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            unoptimized
            className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
          />
          {generation.creationImageKey ? (
            <div className="absolute bottom-3 left-3 size-20 overflow-hidden rounded-lg border-2 border-white bg-[#efe8db] shadow-md sm:size-24">
              <Image
                src={imageUrl(generation.creationImageKey)}
                alt={t("card.originalAlt", { name: generationTitle(generation) })}
                fill
                sizes="96px"
                unoptimized
                className="object-cover"
              />
            </div>
          ) : null}
        </div>
        <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5 sm:pt-5">
          <div className="min-w-0">
            <p className="truncate font-serif text-lg leading-tight">
              {generationTitle(generation)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatDate(generation.createdAt, locale)}
            </p>
          </div>
          <Badge variant="outline" className="shrink-0">
            <Layers3 className="size-3" />
            {generation.components.length}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}
