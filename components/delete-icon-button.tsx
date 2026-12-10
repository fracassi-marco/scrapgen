"use client";

import { Trash2, X } from "lucide-react";
import { useActionState, useState } from "react";

import { initialFormState, type FormState } from "@/app/form-state";
import { FormError } from "@/components/form-error";
import { useT } from "@/components/i18n-provider";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";

type DeleteIconButtonProps = Readonly<{
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  confirmLabel: string;
  pendingLabel: string;
}>;

/** Trash icon that reveals an inline confirmation before submitting the delete. */
export function DeleteIconButton({
  action,
  confirmLabel,
  pendingLabel,
}: DeleteIconButtonProps) {
  const t = useT();
  const [state, formAction] = useActionState(action, initialFormState);
  const [confirming, setConfirming] = useState(false);

  if (!confirming && state.error === null) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={t("common.delete")}
        title={t("common.delete")}
        className="text-destructive hover:text-destructive"
        onClick={() => setConfirming(true)}
      >
        <Trash2 />
      </Button>
    );
  }

  return (
    <form action={formAction} className="flex items-center gap-2">
      <FormError message={state.error} />
      <SubmitButton variant="destructive" size="sm" pendingLabel={pendingLabel}>
        <Trash2 />
        {confirmLabel}
      </SubmitButton>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={t("common.cancel")}
        title={t("common.cancel")}
        onClick={() => setConfirming(false)}
      >
        <X />
      </Button>
    </form>
  );
}
