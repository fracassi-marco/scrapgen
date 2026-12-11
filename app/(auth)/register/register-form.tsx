"use client";

import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";

import { initialFormState } from "@/app/form-state";
import { useT } from "@/components/i18n-provider";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerAction } from "./actions.ts";

export function RegisterForm() {
  const t = useT();
  const [state, formAction] = useActionState(registerAction, initialFormState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">{t("register.email")}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          maxLength={254}
          placeholder={t("register.emailPlaceholder")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{t("login.password")}</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            placeholder="••••••••"
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            aria-label={
              showPassword ? t("login.hidePassword") : t("login.showPassword")
            }
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          {t("register.passwordHint")}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">{t("register.confirmPassword")}</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          maxLength={128}
          placeholder="••••••••"
        />
      </div>

      <FormError message={state.error} />

      <SubmitButton
        size="lg"
        className="w-full"
        pendingLabel={t("register.pending")}
      >
        {t("register.submit")}
      </SubmitButton>
    </form>
  );
}
