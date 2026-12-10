"use client";

import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">
        A stitch slipped
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">
        Something went wrong.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        The studio hit an unexpected error. Try again; if it keeps happening,
        check the server logs.
      </p>
      <Button className="mt-6" onClick={() => reset()}>
        <RotateCcw />
        Try again
      </Button>
    </div>
  );
}
