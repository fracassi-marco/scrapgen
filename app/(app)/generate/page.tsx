import { ImageIcon, Ruler, Shirt, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { GenerateForm } from "./generate-form.tsx";
import type {
  GenerateFabricOption,
  GeneratePatternOption,
} from "./types.ts";

export const metadata: Metadata = {
  title: "Generate",
};

export default async function GeneratePage() {
  const user = await requireUser();
  const [patterns, fabrics] = await Promise.all([
    useCases.listPatterns({ actor: user }),
    useCases.listFabrics({ actor: user }),
  ]);

  const patternOptions: GeneratePatternOption[] = patterns.map((pattern) => ({
    id: pattern.id,
    name: pattern.name,
    imageKey: pattern.imageKey,
    components: pattern.components.map((component) => ({
      id: component.id,
      name: component.name,
    })),
  }));

  const fabricOptions: GenerateFabricOption[] = fabrics.map((fabric) => ({
    id: fabric.id,
    name: fabric.name,
    color: fabric.color,
    imageKey: fabric.imageKey,
  }));

  const missingFabrics = fabrics.length === 0;
  const missingPatterns = patterns.length === 0;

  return (
    <>
      <PageHeader
        eyebrow="The combination"
        title="Generate a fabric study"
        description="Choose a pattern and assign one fabric to each component. Scrapgen blends the fabric textures over the pattern photo, then saves the preview to your gallery."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" />
          {patterns.length} patterns · {fabrics.length} fabrics
        </span>
      </PageHeader>

      {missingFabrics || missingPatterns ? (
        <div className="grid gap-4 md:grid-cols-2">
          {missingFabrics ? (
            <EmptyState
              icon={Shirt}
              title="Add a fabric first"
              description="The generator needs at least one fabric photo to dress the pattern."
              action={
                <Link href="/fabrics" className={buttonVariants()}>
                  <Shirt />
                  Go to fabrics
                </Link>
              }
            />
          ) : null}
          {missingPatterns ? (
            <EmptyState
              icon={Ruler}
              title="Add a pattern first"
              description="A pattern photo and its components tell the generator where each fabric goes."
              action={
                <Link href="/patterns" className={buttonVariants()}>
                  <Ruler />
                  Go to patterns
                </Link>
              }
            />
          ) : null}
        </div>
      ) : (
        <GenerateForm patterns={patternOptions} fabrics={fabricOptions} />
      )}

      {patterns.length === 0 && fabrics.length === 0 ? (
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ImageIcon className="size-3.5" />
          Previews are stored privately in your gallery.
        </div>
      ) : null}
    </>
  );
}
