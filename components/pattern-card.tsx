import { Shapes } from "lucide-react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Pattern } from "@/domain/pattern/pattern";
import { formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/images";

export function PatternCard({ pattern }: { pattern: Pattern }) {
  return (
    <Card className="h-full overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={imageUrl(pattern.imageKey)}
          alt={pattern.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className="object-cover"
        />
      </div>
      <CardContent className="p-4 sm:p-5 sm:pt-5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-serif text-lg leading-tight">{pattern.name}</h2>
          <Badge variant="outline" className="shrink-0">
            <Shapes className="size-3" />
            {pattern.components.length}
          </Badge>
        </div>
        {pattern.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {pattern.description}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pattern.components.map((component) => (
            <Badge key={component.id} variant="secondary" className="font-normal">
              {component.name}
            </Badge>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Added {formatDate(pattern.createdAt)}
        </p>
      </CardContent>
    </Card>
  );
}
