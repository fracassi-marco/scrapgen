"use client";

import { Plus } from "lucide-react";
import { useActionState } from "react";

import { useT } from "@/components/i18n-provider";
import { FormError } from "@/components/form-error";
import { ImageFileInput } from "@/components/image-file-input";
import { ScrapStatusSelect } from "@/components/scrap-status-select";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { initialFormState } from "@/app/form-state";
import { createScrapAction } from "./actions.ts";

export function ScrapForm() {
  const t = useT();
  const [state, formAction] = useActionState(
    createScrapAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="scrap-name">{t("scraps.form.name")}</Label>
        <Input
          id="scrap-name"
          name="name"
          required
          maxLength={120}
          placeholder={t("scraps.form.namePlaceholder")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="scrap-color">{t("scraps.form.color")}</Label>
        <Input
          id="scrap-color"
          name="color"
          maxLength={80}
          placeholder={t("scraps.form.colorPlaceholder")}
        />
      </div>

      <ScrapStatusSelect id="scrap-status" />

      <div className="space-y-2">
        <Label htmlFor="scrap-description">{t("common.notes")}</Label>
        <Textarea
          id="scrap-description"
          name="description"
          maxLength={600}
          rows={3}
          placeholder={t("scraps.form.notesPlaceholder")}
        />
      </div>

      <ImageFileInput name="photo" label={t("scraps.form.photo")} />

      <FormError message={state.error} />

      <SubmitButton className="w-full" pendingLabel={t("scraps.form.pending")}>
        <Plus />
        {t("scraps.form.submit")}
      </SubmitButton>
    </form>
  );
}
