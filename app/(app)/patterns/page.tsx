import { Ruler } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PatternCard } from "@/components/pattern-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { PatternForm } from "./pattern-form.tsx";

export const metadata: Metadata = {
  title: "Patterns",
};

export default async function PatternsPage() {
  const user = await requireUser();
  const patterns = await useCases.listPatterns({ actor: user });

  return (
    <>
      <PageHeader
        eyebrow="The shapes"
        title="Patterns"
        description="A pattern is a photo of the finished piece plus the components that can receive different fabrics. Small backpacks, wallets, pouches — anything with a silhouette."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)] lg:items-start">
        <section>
          {patterns.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {patterns.map((pattern) => (
                <PatternCard key={pattern.id} pattern={pattern} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Ruler}
              title="No patterns yet"
              description="Add a pattern photo and name its components. A pouch might be a body plus a closure; a backpack can have a base, straps and a flap."
            />
          )}
        </section>

        <aside className="lg:sticky lg:top-8">
          <Card>
            <CardHeader>
              <CardTitle>Add a pattern</CardTitle>
              <CardDescription>
                Start with one component for a single-fabric project, or add
                pieces when the item mixes fabrics.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PatternForm />
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
