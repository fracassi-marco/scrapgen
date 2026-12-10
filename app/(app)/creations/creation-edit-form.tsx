"use client";

import { Save } from "lucide-react";
import { useActionState } from "react";

import { initialFormState, type FormState } from "@/app/form-state";
import { FormError } from "@/components/form-error";
import { useT } from "@/components/i18n-provider";
import {
  ComponentsEditor,
  type ComponentDraft,
} from "@/components/components-editor";
import {
  MaterialsEditor,
  type MaterialDraft,
} from "@/components/materials-editor";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type CreationEditFormProps = Readonly<{
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  creation: Readonly<{
    name: string;
    description: string;
    components: readonly ComponentDraft[];
    materials: readonly MaterialDraft[];
  }>;
}>;

export function CreationEditForm({ action, creation }: CreationEditFormProps) {
  const t = useT();
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="creation-name">{t("creations.form.name")}</Label>
        <Input
          id="creation-name"
          name="name"
          required
          maxLength={120}
          defaultValue={creation.name}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="creation-description">{t("common.notes")}</Label>
        <Textarea
          id="creation-description"
          name="description"
          maxLength={600}
          rows={4}
          defaultValue={creation.description}
          placeholder={t("creations.form.notesPlaceholder")}
        />
      </div>

      <ComponentsEditor initial={creation.components} />

      <MaterialsEditor
        idPrefix="creation-material"
        initial={creation.materials}
      />

      <FormError message={state.error} />

      <SubmitButton
        className="w-full"
        pendingLabel={t("creations.edit.pending")}
      >
        <Save />
        {t("common.save")}
      </SubmitButton>
    </form>
  );
}
