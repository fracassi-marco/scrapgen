import { Shirt } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { FabricCard } from "@/components/fabric-card";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { FabricForm } from "./fabric-form.tsx";

export const metadata: Metadata = {
  title: "Fabrics",
};

export default async function FabricsPage() {
  const user = await requireUser();
  const fabrics = await useCases.listFabrics({ actor: user });

  return (
    <>
      <PageHeader
        eyebrow="The stash"
        title="Fabrics"
        description="Photograph the pieces you have — full metres, fat quarters or the last usable scrap. Each one becomes a possible component."
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)] lg:items-start">
        <section>
          {fabrics.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {fabrics.map((fabric) => (
                <FabricCard key={fabric.id} fabric={fabric} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Shirt}
              title="Your stash is empty"
              description="Add your first fabric photo. A clear, top-down shot works best for previews."
            />
          )}
        </section>

        <aside className="lg:sticky lg:top-8">
          <Card>
            <CardHeader>
              <CardTitle>Add a fabric</CardTitle>
              <CardDescription>
                One photo and a short note. You can keep adding the rest of the
                stash later.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FabricForm />
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}
