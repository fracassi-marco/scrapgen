import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteSection } from "@/components/delete-section";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NotFoundError } from "@/domain/shared/errors";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { imageUrl } from "@/lib/images";
import { deleteCreationAction, updateCreationAction } from "../../actions.ts";
import { CreationEditForm } from "../../creation-edit-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("creations.edit.title") };
}

export default async function EditCreationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const t = await getTranslator();
  const { id } = await params;

  let creation;
  try {
    creation = await useCases.getCreation({ actor: user, creationId: id });
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  return (
    <>
      <PageHeader
        eyebrow={t("creations.edit.eyebrow")}
        title={creation.name}
        description={t("creations.edit.description")}
      >
        <Link
          href={`/creations/${encodeURIComponent(creation.id)}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft />
          {t("common.back")}
        </Link>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <Card className="overflow-hidden">
          <div className="relative aspect-[4/3] bg-muted">
            <Image
              src={imageUrl(creation.imageKey)}
              alt={creation.name}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              unoptimized
              className="object-contain"
            />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <CreationEditForm
                action={updateCreationAction.bind(null, creation.id)}
                creation={{
                  name: creation.name,
                  description: creation.description,
                  components: creation.components.map((component) => ({
                    name: component.name,
                    location: component.location,
                  })),
                  materials: creation.materials.map((material) => ({
                    name: material.name,
                    quantity: material.quantity,
                    unit: material.unit,
                  })),
                }}
              />
            </CardContent>
          </Card>

          <DeleteSection
            action={deleteCreationAction.bind(null, creation.id)}
            title={t("creations.delete.title")}
            description={t("creations.delete.description")}
            actionLabel={t("creations.delete.action")}
            confirmLabel={t("creations.delete.confirm")}
            pendingLabel={t("creations.delete.pending")}
          />
        </div>
      </div>
    </>
  );
}
