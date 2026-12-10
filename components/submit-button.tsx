"use client";

import { useFormStatus } from "react-dom";

import { useT } from "@/components/i18n-provider";
import { Button, type ButtonProps } from "@/components/ui/button";

export function SubmitButton({
  children,
  pendingLabel,
  ...props
}: ButtonProps & { pendingLabel?: string }) {
  const t = useT();
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? (pendingLabel ?? t("common.working")) : children}
    </Button>
  );
}
