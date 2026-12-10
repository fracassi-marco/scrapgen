"use client";

import { Plus } from "lucide-react";
import { useActionState } from "react";

import { initialFormState } from "@/app/form-state";
import { useT } from "@/components/i18n-provider";
import { FormError } from "@/components/form-error";
import { ComponentsEditor } from "@/components/components-editor";
import { MaterialsEditor } from "@/components/materials-editor";
import { ImageFileInput } from "@/components/image-file-input";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCreationAction } from "./actions.ts";

export function CreationForm() {
  const t = useT();
  const [state, formAction] = useActionState(
    createCreationAction,
    initialFormState,
  );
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

      <div className="flex items-start gap-2">
        <input
          id="creation-remove-background"
          name="removeBackground"
          type="checkbox"
          className="mt-1 size-4"
        />
        <div className="space-y-0.5">
          <Label htmlFor="creation-remove-background">
            {t("creations.form.removeBackground")}
          </Label>
          <p className="text-xs text-muted-foreground">
            {t("creations.form.removeBackgroundHint")}
          </p>
        </div>
      </div>

      <ComponentsEditor />

      <MaterialsEditor idPrefix="creation-material" />

      <FormError message={state.error} />

      <SubmitButton className="w-full" pendingLabel={t("creations.form.pending")}>
        <Plus />
        {t("creations.form.submit")}
      </SubmitButton>
    </form>
  );
}
