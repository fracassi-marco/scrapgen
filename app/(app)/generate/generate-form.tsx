"use client";

import { ImageIcon, Sparkles } from "lucide-react";
import Image from "next/image";
import { useActionState, useState } from "react";

import { initialFormState } from "@/app/form-state";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { imageUrl } from "@/lib/images";
import { generateItemAction } from "./actions.ts";
import type {
  GenerateFabricOption,
  GeneratePatternOption,
} from "./types.ts";

export function GenerateForm({
  patterns,
  fabrics,
}: {
  patterns: readonly GeneratePatternOption[];
  fabrics: readonly GenerateFabricOption[];
}) {
  const [state, formAction] = useActionState(
    generateItemAction,
    initialFormState,
  );
  const [patternId, setPatternId] = useState(patterns[0]?.id ?? "");
  const selectedPattern =
    patterns.find((pattern) => pattern.id === patternId) ?? patterns[0];

  if (!selectedPattern) {
    return null;
  }

  return (
    <form
      action={formAction}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] lg:items-start"
    >
      <div className="space-y-4">
        <Card className="overflow-hidden">
          <div className="relative aspect-[4/3] bg-muted">
            {selectedPattern.imageKey ? (
              <Image
                src={imageUrl(selectedPattern.imageKey)}
                alt={selectedPattern.name}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                unoptimized
                className="object-contain"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                <ImageIcon className="size-8" />
              </div>
            )}
          </div>
          <CardContent className="p-4 sm:p-5 sm:pt-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Pattern photo
            </p>
            <h2 className="mt-1.5 font-serif text-2xl">
              {selectedPattern.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {selectedPattern.components.length} component
              {selectedPattern.components.length === 1 ? "" : "s"} will receive
              a fabric. Each patch is blended over its area of the photo.
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-2 sm:grid-cols-2">
          {fabrics.slice(0, 6).map((fabric) => (
            <div
              key={fabric.id}
              className="flex items-center gap-2 rounded-xl border border-border/70 bg-card/60 px-2.5 py-2"
            >
              <span className="relative size-8 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image
                  src={imageUrl(fabric.imageKey)}
                  alt=""
                  fill
                  sizes="32px"
                  unoptimized
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{fabric.name}</p>
                {fabric.color ? (
                  <p className="truncate text-[11px] text-muted-foreground">
                    {fabric.color}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Build the fabric plan</CardTitle>
          <CardDescription>
            Pick a pattern, then dress each component with one of your fabrics.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="patternId">Pattern</Label>
            <Select
              id="patternId"
              name="patternId"
              value={patternId}
              onChange={(event) => setPatternId(event.target.value)}
              required
            >
              {patterns.map((pattern) => (
                <option key={pattern.id} value={pattern.id}>
                  {pattern.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-3">
            {selectedPattern.components.map((component, index) => (
              <div
                key={component.id}
                className="rounded-xl border border-border/70 bg-muted/30 p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
                    {index + 1}
                  </span>
                  <Label
                    htmlFor={`fabric-${component.id}`}
                    className="flex-1"
                  >
                    {component.name}
                  </Label>
                </div>
                <Select
                  id={`fabric-${component.id}`}
                  name={`fabric:${component.id}`}
                  required
                  defaultValue={fabrics[0]?.id ?? ""}
                  className="mt-2 bg-card"
                >
                  {fabrics.map((fabric) => (
                    <option key={fabric.id} value={fabric.id}>
                      {fabric.name}
                      {fabric.color ? ` — ${fabric.color}` : ""}
                    </option>
                  ))}
                </Select>
              </div>
            ))}
          </div>

          <FormError message={state.error} />

          <SubmitButton
            size="lg"
            className="w-full"
            pendingLabel="Composing your study…"
          >
            <Sparkles />
            Generate fabric study
          </SubmitButton>
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            Rendering happens on the server and can take a few seconds.
          </p>
        </CardContent>
      </Card>
    </form>
  );
}
