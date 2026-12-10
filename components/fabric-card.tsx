import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Fabric } from "@/domain/fabric/fabric";
import { formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/images";

export function FabricCard({ fabric }: { fabric: Fabric }) {
  return (
    <Card className="h-full overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={imageUrl(fabric.imageKey)}
          alt={fabric.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className="object-cover"
        />
      </div>
      <CardContent className="p-4 sm:p-5 sm:pt-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-serif text-lg leading-tight">{fabric.name}</h2>
          {fabric.color ? (
            <Badge variant="accent" className="shrink-0">
              {fabric.color}
            </Badge>
          ) : null}
        </div>
        {fabric.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {fabric.description}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-muted-foreground">
          Added {formatDate(fabric.createdAt)}
        </p>
      </CardContent>
    </Card>
  );
}
