import { Scissors } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getTranslator } from "@/infrastructure/i18n/server.ts";

export default async function NotFoundPage() {
  const t = await getTranslator();
  return (
    <main className="paper-texture flex min-h-screen items-center justify-center px-5">
      <div className="max-w-md text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Scissors className="size-6" />
        </span>
        <p className="mt-6 text-xs font-semibold tracking-[0.24em] text-primary uppercase">
          {t("notFound.eyebrow")}
        </p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight">
          {t("notFound.title")}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {t("notFound.description")}
        </p>
        <Link href="/dashboard" className={buttonVariants({ className: "mt-6" })}>
          {t("notFound.back")}
        </Link>
      </div>
    </main>
  );
}
