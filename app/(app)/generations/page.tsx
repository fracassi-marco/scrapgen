import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { GenerationCard } from "@/components/generation-card";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";

export const metadata: Metadata = {
  title: "Gallery",
};

export default async function GenerationsPage() {
  const user = await requireUser();
  const generations = await useCases.listGenerations({ actor: user });

  return (
    <>
      <PageHeader
        eyebrow="The archive"
        title="Fabric studies"
        description="Every generated preview is kept here. Open a study to see the component recipe or generate a new variation."
      >
        <Link href="/generate" className={buttonVariants()}>
          <Sparkles />
          New study
        </Link>
      </PageHeader>

      {generations.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {generations.map((generation, index) => (
            <GenerationCard
              key={generation.id}
              generation={generation}
              priority={index === 0}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="The gallery is waiting"
          description="Generate a preview by combining a pattern with one or more fabrics. Each study appears here automatically."
          action={
            <Link href="/generate" className={buttonVariants()}>
              <Sparkles />
              Generate a study
            </Link>
          }
        />
      )}
    </>
  );
}
