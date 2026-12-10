"use client";

import { Check } from "lucide-react";
import { useActionState } from "react";

import { FormError } from "@/components/form-error";
import { useT } from "@/components/i18n-provider";
import { SubmitButton } from "@/components/submit-button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { LanguagePreference } from "@/domain/user/locale";
import { updateSettingsAction } from "./actions.ts";
import { initialSettingsState } from "./settings-state.ts";

export function SettingsForm({
  language,
}: {
  language: LanguagePreference;
}) {
  const t = useT();
  const [state, formAction] = useActionState(
    updateSettingsAction,
    initialSettingsState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="language">{t("settings.language.label")}</Label>
        <Select id="language" name="language" defaultValue={language}>
          <option value="browser">{t("settings.language.browser")}</option>
          <option value="en">{t("settings.language.en")}</option>
          <option value="it">{t("settings.language.it")}</option>
        </Select>
      </div>

      <FormError message={state.error} />

      {state.saved ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Check className="size-4 text-primary" />
          {state.message}
        </p>
      ) : null}

      <SubmitButton pendingLabel={t("settings.saving")}>
        {t("settings.save")}
      </SubmitButton>
    </form>
  );
}
