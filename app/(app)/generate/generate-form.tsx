"use client";

import { ImageIcon, Sparkles } from "lucide-react";
import Image from "next/image";
import { useActionState, useState } from "react";

import { initialFormState } from "@/app/form-state";
import { useT } from "@/components/i18n-provider";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { imageUrl } from "@/lib/images";
import { generateItemAction } from "./actions.ts";
import type {
  GenerateScrapOption,
  GenerateCreationOption,
} from "./types.ts";

export function GenerateForm({
  creations,
  scraps,
  initialCreationId,
}: {
  creations: readonly GenerateCreationOption[];
  scraps: readonly GenerateScrapOption[];
  initialCreationId?: string;
}) {
  const t = useT();
  const [state, formAction] = useActionState(
    generateItemAction,
    initialFormState,
  );
  const [creationId, setCreationId] = useState(
    creations.find((creation) => creation.id === initialCreationId)?.id ??
      creations[0]?.id ??
      "",
  );
  const selectedCreation =
    creations.find((creation) => creation.id === creationId) ?? creations[0];

  if (!selectedCreation) {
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
            {selectedCreation.imageKey ? (
              <Image
                src={imageUrl(selectedCreation.imageKey)}
                alt={selectedCreation.name}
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
              {t("generate.creationPhoto")}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl">
              {selectedCreation.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t("generate.willReceive", {
                count: selectedCreation.components.length,
              })}
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-2 sm:grid-cols-2">
          {scraps.slice(0, 6).map((scrap) => (
            <div
              key={scrap.id}
              className="flex items-center gap-2 rounded-xl border border-border/70 bg-card/60 px-2.5 py-2"
            >
              <span className="relative size-8 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image
                  src={imageUrl(scrap.imageKey)}
                  alt=""
                  fill
                  sizes="32px"
                  unoptimized
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{scrap.name}</p>
                {scrap.color ? (
                  <p className="truncate text-[11px] text-muted-foreground">
                    {scrap.color}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("generate.plan.title")}</CardTitle>
          <CardDescription>
            {t("generate.plan.description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="creationId">{t("generate.plan.creation")}</Label>
            <Select
              id="creationId"
              name="creationId"
              value={creationId}
              onChange={(event) => setCreationId(event.target.value)}
              required
            >
              {creations.map((creation) => (
                <option key={creation.id} value={creation.id}>
                  {creation.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">{t("generate.plan.title.label")}</Label>
            <Input
              id="title"
              name="title"
              maxLength={120}
              placeholder={selectedCreation.name}
            />
            <p className="text-xs text-muted-foreground">
              {t("generate.plan.title.hint")}
            </p>
          </div>

          <div className="space-y-3">
            {selectedCreation.components.map((component, index) => (
              <div
                key={component.id}
                className="rounded-xl border border-border/70 bg-muted/30 p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
                    {index + 1}
                  </span>
                  <Label
                    htmlFor={`scrap-${component.id}`}
                    className="flex-1"
                  >
                    {component.name}
                  </Label>
                </div>
                <Select
                  id={`scrap-${component.id}`}
                  name={`scrap:${component.id}`}
                  required
                  defaultValue={scraps[0]?.id ?? ""}
                  className="mt-2 bg-card"
                >
                  {scraps.map((scrap) => (
                    <option key={scrap.id} value={scrap.id}>
                      {scrap.name}
                      {scrap.color ? ` — ${scrap.color}` : ""}
                      {scrap.status === "available"
                        ? ""
                        : ` (${t(`scraps.status.${scrap.status}`)})`}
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
            pendingLabel={t("generate.pending")}
          >
            <Sparkles />
            {t("generate.submit")}
          </SubmitButton>
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            {t("generate.serverNote")}
          </p>
        </CardContent>
      </Card>
    </form>
  );
}
