"use client";

import { Save } from "lucide-react";
import { useActionState } from "react";

import { initialFormState, type FormState } from "@/app/form-state";
import { FormError } from "@/components/form-error";
import { useT } from "@/components/i18n-provider";
import { ScrapStatusSelect } from "@/components/scrap-status-select";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ScrapStatus } from "@/domain/scrap/scrap";

type ScrapEditFormProps = Readonly<{
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  scrap: Readonly<{
    name: string;
    color: string;
    description: string;
    status: ScrapStatus;
  }>;
}>;

export function ScrapEditForm({ action, scrap }: ScrapEditFormProps) {
  const t = useT();
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="scrap-name">{t("scraps.form.name")}</Label>
        <Input
          id="scrap-name"
          name="name"
          required
          maxLength={120}
          defaultValue={scrap.name}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="scrap-color">{t("scraps.form.color")}</Label>
        <Input
          id="scrap-color"
          name="color"
          maxLength={80}
          defaultValue={scrap.color}
          placeholder={t("scraps.form.colorPlaceholder")}
        />
      </div>

      <ScrapStatusSelect id="scrap-status" defaultValue={scrap.status} />

      <div className="space-y-2">
        <Label htmlFor="scrap-description">{t("common.notes")}</Label>
        <Textarea
          id="scrap-description"
          name="description"
          maxLength={600}
          rows={4}
          defaultValue={scrap.description}
          placeholder={t("scraps.form.notesPlaceholder")}
        />
      </div>

      <FormError message={state.error} />

      <SubmitButton className="w-full" pendingLabel={t("scraps.edit.pending")}>
        <Save />
        {t("common.save")}
      </SubmitButton>
    </form>
  );
}
