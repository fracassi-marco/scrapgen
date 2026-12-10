"use client";

import { RotateCcw } from "lucide-react";

import { useT } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useT();
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">
        {t("error.eyebrow")}
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">
        {t("error.title")}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {t("error.description")}
      </p>
      <Button className="mt-6" onClick={() => reset()}>
        <RotateCcw />
        {t("error.retry")}
      </Button>
    </div>
  );
}
