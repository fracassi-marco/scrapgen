"use client";

import { Plus, X } from "lucide-react";
import { useRef, useState } from "react";

import { useT } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_COMPONENTS } from "@/domain/creation/creation";

export type ComponentDraft = Readonly<{
  name: string;
  location: string;
}>;

type ComponentRow = ComponentDraft & { key: number };

export function ComponentsEditor({
  initial,
}: Readonly<{ initial?: readonly ComponentDraft[] }>) {
  const t = useT();
  const startRows: readonly ComponentDraft[] =
    initial && initial.length > 0 ? initial : [{ name: "", location: "" }];
  const nextKey = useRef(startRows.length);
  const [rows, setRows] = useState<ComponentRow[]>(
    startRows.map((row, key) => ({ ...row, key })),
  );

  function addRow() {
    if (rows.length >= MAX_COMPONENTS) {
      return;
    }
    setRows((current) => [
      ...current,
      { key: nextKey.current, name: "", location: "" },
    ]);
    nextKey.current += 1;
  }

  function updateRow(key: number, changes: Partial<ComponentDraft>) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  function removeRow(key: number) {
    setRows((current) => current.filter((row) => row.key !== key));
  }

  return (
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
            disabled={rows.length >= MAX_COMPONENTS}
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
                      updateRow(row.key, { name: event.target.value })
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

              <div className="mt-2 space-y-1">
                <Label
                  htmlFor={`component-location-${row.key}`}
                  className="text-[11px] text-muted-foreground"
                >
                  {t("creations.form.location")}
                </Label>
                <Input
                  id={`component-location-${row.key}`}
                  name="componentLocation"
                  maxLength={160}
                  required={rows.length > 1}
                  className="h-9 px-2 text-sm"
                  value={row.location}
                  onChange={(event) =>
                    updateRow(row.key, { location: event.target.value })
                  }
                  placeholder={
                    index === 0
                      ? t("creations.form.locationPlaceholderFirst")
                      : t("creations.form.locationPlaceholderNext")
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
  );
}
