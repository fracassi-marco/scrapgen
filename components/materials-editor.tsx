"use client";

import { Plus, X } from "lucide-react";
import { useRef, useState } from "react";

import { useT } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { MATERIAL_UNITS, type MaterialUnit } from "@/domain/creation/creation";

const MAX_MATERIALS = 20;

export type MaterialDraft = Readonly<{
  name: string;
  quantity: number;
  unit: MaterialUnit;
}>;

type Row = {
  key: number;
  name: string;
  quantity: string;
  unit: MaterialUnit;
};

/**
 * Editable list of the fabrics and accessories a creation needs. Rows are
 * submitted as the parallel fields materialName / materialQuantity /
 * materialUnit; empty rows are ignored by the server.
 */
export function MaterialsEditor({
  idPrefix,
  initial = [],
}: {
  idPrefix: string;
  initial?: readonly MaterialDraft[];
}) {
  const t = useT();
  const nextKey = useRef(initial.length);
  const [rows, setRows] = useState<Row[]>(() =>
    initial.map((material, index) => ({
      key: index,
      name: material.name,
      quantity: String(material.quantity),
      unit: material.unit,
    })),
  );

  function addRow() {
    if (rows.length >= MAX_MATERIALS) {
      return;
    }
    const unit: MaterialUnit = rows.length === 0 ? "m2" : "pcs";
    setRows((current) => [
      ...current,
      { key: nextKey.current, name: "", quantity: "", unit },
    ]);
    nextKey.current += 1;
  }

  function updateRow(key: number, changes: Partial<Omit<Row, "key">>) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-muted/40 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{t("creations.materials.title")}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {t("creations.materials.hint")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={addRow}
          disabled={rows.length >= MAX_MATERIALS}
        >
          <Plus />
          {t("creations.materials.add")}
        </Button>
      </div>

      {rows.length > 0 ? (
        <div className="mt-3 space-y-2.5">
          {rows.map((row, index) => (
            <div
              key={row.key}
              className="rounded-xl border border-border/70 bg-card p-3"
            >
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Label htmlFor={`${idPrefix}-name-${row.key}`}>
                    {t("creations.materials.item", { index: index + 1 })}
                  </Label>
                  <Input
                    id={`${idPrefix}-name-${row.key}`}
                    name="materialName"
                    maxLength={80}
                    value={row.name}
                    onChange={(event) =>
                      updateRow(row.key, { name: event.target.value })
                    }
                    placeholder={
                      index === 0
                        ? t("creations.materials.namePlaceholderFirst")
                        : t("creations.materials.namePlaceholderNext")
                    }
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setRows((current) =>
                      current.filter((item) => item.key !== row.key),
                    )
                  }
                  aria-label={t("creations.materials.remove", {
                    index: index + 1,
                  })}
                >
                  <X />
                </Button>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label
                    htmlFor={`${idPrefix}-quantity-${row.key}`}
                    className="text-[11px] text-muted-foreground"
                  >
                    {t("creations.materials.quantity")}
                  </Label>
                  <Input
                    id={`${idPrefix}-quantity-${row.key}`}
                    name="materialQuantity"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    className="h-9 px-2 text-sm"
                    value={row.quantity}
                    onChange={(event) =>
                      updateRow(row.key, { quantity: event.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label
                    htmlFor={`${idPrefix}-unit-${row.key}`}
                    className="text-[11px] text-muted-foreground"
                  >
                    {t("creations.materials.unit")}
                  </Label>
                  <Select
                    id={`${idPrefix}-unit-${row.key}`}
                    name="materialUnit"
                    className="h-9 px-2 text-sm"
                    value={row.unit}
                    onChange={(event) =>
                      updateRow(row.key, {
                        unit: toUnit(event.target.value, row.unit),
                      })
                    }
                  >
                    {MATERIAL_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {t(`creations.materials.unit.${unit}`)}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function toUnit(value: string, fallback: MaterialUnit): MaterialUnit {
  return MATERIAL_UNITS.find((unit) => unit === value) ?? fallback;
}
