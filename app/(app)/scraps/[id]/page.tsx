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
import { deleteScrapAction, updateScrapAction } from "../actions.ts";
import { ScrapEditForm } from "../scrap-edit-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("scraps.edit.title") };
}

export default async function EditScrapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const t = await getTranslator();
  const { id } = await params;

  let scrap;
  try {
    scrap = await useCases.getScrap({ actor: user, scrapId: id });
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  return (
    <>
      <PageHeader
        eyebrow={t("scraps.edit.eyebrow")}
        title={scrap.name}
        description={t("scraps.edit.description")}
      >
        <Link
          href="/scraps"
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
              src={imageUrl(scrap.imageKey)}
              alt={scrap.name}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              unoptimized
              className="object-cover"
            />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <ScrapEditForm
                action={updateScrapAction.bind(null, scrap.id)}
                scrap={{
                  name: scrap.name,
                  color: scrap.color,
                  description: scrap.description,
                  status: scrap.status,
                }}
              />
            </CardContent>
          </Card>

          <DeleteSection
            action={deleteScrapAction.bind(null, scrap.id)}
            title={t("scraps.delete.title")}
            description={t("scraps.delete.description")}
            actionLabel={t("scraps.delete.action")}
            confirmLabel={t("scraps.delete.confirm")}
            pendingLabel={t("scraps.delete.pending")}
          />
        </div>
      </div>
    </>
  );
}
