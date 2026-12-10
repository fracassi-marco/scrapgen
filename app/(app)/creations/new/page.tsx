import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { CreationForm } from "../creation-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("creations.form.title") };
}

export default async function NewCreationPage() {
  await requireUser();
  const t = await getTranslator();

  return (
    <>
      <PageHeader
        eyebrow={t("creations.eyebrow")}
        title={t("creations.form.title")}
      >
        <Link
          href="/creations"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ArrowLeft />
          {t("common.back")}
        </Link>
      </PageHeader>

      <Card className="max-w-2xl">
        <CardContent className="p-5 sm:p-6">
          <CreationForm />
        </CardContent>
      </Card>
    </>
  );
}
