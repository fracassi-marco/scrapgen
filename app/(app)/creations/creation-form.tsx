"use client";

import { Plus, X } from "lucide-react";
import { useActionState, useRef, useState } from "react";

import { initialFormState } from "@/app/form-state";
import { useT } from "@/components/i18n-provider";
import { FormError } from "@/components/form-error";
import { ImageFileInput } from "@/components/image-file-input";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCreationAction } from "./actions.ts";

type ComponentRow = {
  key: number;
  name: string;
};

const regionFields = [
  { field: "componentX", label: "creations.form.regionX" },
  { field: "componentY", label: "creations.form.regionY" },
  { field: "componentWidth", label: "creations.form.regionWidth" },
  { field: "componentHeight", label: "creations.form.regionHeight" },
] as const;

export function CreationForm() {
  const t = useT();
  const [state, formAction] = useActionState(
    createCreationAction,
    initialFormState,
  );
  const nextKey = useRef(1);
  const [rows, setRows] = useState<ComponentRow[]>([{ key: 0, name: "" }]);

  function addRow() {
    if (rows.length >= 8) {
      return;
    }
    setRows((current) => [...current, { key: nextKey.current, name: "" }]);
    nextKey.current += 1;
  }

  function removeRow(key: number) {
    setRows((current) => current.filter((row) => row.key !== key));
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="creation-name">{t("creations.form.name")}</Label>
        <Input
          id="creation-name"
          name="name"
          required
          maxLength={120}
          placeholder={t("creations.form.namePlaceholder")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="creation-description">{t("common.notes")}</Label>
        <Textarea
          id="creation-description"
          name="description"
          maxLength={600}
          rows={3}
          placeholder={t("creations.form.notesPlaceholder")}
        />
      </div>

      <ImageFileInput name="photo" label={t("creations.form.photo")} />

      <div className="rounded-2xl border border-border/80 bg-muted/40 p-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium">
              {t("creations.form.components")}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {t("creations.form.componentsHint")}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addRow}
            disabled={rows.length >= 8}
          >
            <Plus />
            {t("creations.form.addPiece")}
          </Button>
        </div>

        <div className="mt-3 space-y-2.5">
          {rows.map((row, index) => (
            <div
              key={row.key}
              className="rounded-xl border border-border/70 bg-card p-3"
            >
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Label htmlFor={`component-name-${row.key}`}>
                    {t("creations.form.piece", { index: index + 1 })}
                  </Label>
                  <Input
                    id={`component-name-${row.key}`}
                    name="componentName"
                    required
                    maxLength={80}
                    value={row.name}
                    onChange={(event) =>
                      setRows((current) =>
                        current.map((item) =>
                          item.key === row.key
                            ? { ...item, name: event.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder={
                      index === 0
                        ? t("creations.form.piecePlaceholderFirst")
                        : t("creations.form.piecePlaceholderNext")
                    }
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeRow(row.key)}
                  disabled={rows.length === 1}
                  aria-label={t("creations.form.removePiece", { index: index + 1 })}
                >
                  <X />
                </Button>
              </div>

              <details className="mt-2">
                <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground">
                  {t("creations.form.area")}
                </summary>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {regionFields.map((region) => (
                    <div key={region.field} className="space-y-1">
                      <Label
                        htmlFor={`${region.field}-${row.key}`}
                        className="text-[11px] text-muted-foreground"
                      >
                        {t(region.label)}
                      </Label>
                      <Input
                        id={`${region.field}-${row.key}`}
                        name={region.field}
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        className="h-9 px-2 text-xs"
                        placeholder={t("creations.form.regionAuto")}
                      />
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  {t("creations.form.areaHelp")}
                </p>
              </details>
            </div>
          ))}
        </div>
      </div>

      <FormError message={state.error} />

      <SubmitButton className="w-full" pendingLabel={t("creations.form.pending")}>
        <Plus />
        {t("creations.form.submit")}
      </SubmitButton>
    </form>
  );
}
