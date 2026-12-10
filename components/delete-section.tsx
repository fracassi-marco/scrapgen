"use client";

import { Trash2 } from "lucide-react";
import { useActionState } from "react";

import { initialFormState, type FormState } from "@/app/form-state";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type DeleteSectionProps = Readonly<{
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  title: string;
  description: string;
  actionLabel: string;
  confirmLabel: string;
  pendingLabel: string;
}>;

/** Two-step delete: the destructive button only appears after opening the section. */
export function DeleteSection({
  action,
  title,
  description,
  actionLabel,
  confirmLabel,
  pendingLabel,
}: DeleteSectionProps) {
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <details className="group" open={state.error !== null}>
          <summary className="inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-destructive/40 px-5 text-sm font-medium text-destructive hover:bg-destructive/5 group-open:hidden">
            <Trash2 className="size-4" />
            {actionLabel}
          </summary>
          <form action={formAction} className="space-y-3">
            <FormError message={state.error} />
            <SubmitButton variant="destructive" pendingLabel={pendingLabel}>
              <Trash2 />
              {confirmLabel}
            </SubmitButton>
          </form>
        </details>
      </CardContent>
    </Card>
  );
}
