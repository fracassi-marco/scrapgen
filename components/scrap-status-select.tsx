"use client";

import { useT } from "@/components/i18n-provider";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SCRAP_STATUSES, type ScrapStatus } from "@/domain/scrap/scrap";

export function ScrapStatusSelect({
  id,
  defaultValue = "available",
}: {
  id: string;
  defaultValue?: ScrapStatus;
}) {
  const t = useT();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{t("scraps.form.status")}</Label>
      <Select id={id} name="status" defaultValue={defaultValue}>
        {SCRAP_STATUSES.map((status) => (
          <option key={status} value={status}>
            {t(`scraps.status.${status}`)}
          </option>
        ))}
      </Select>
    </div>
  );
}
