"use client";

import { Eye, EyeOff, KeyRound } from "lucide-react";
import { useActionState, useState } from "react";

import { useT } from "@/components/i18n-provider";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction } from "./actions.ts";
import { initialLoginState } from "./login-state.ts";

export function LoginForm() {
  const t = useT();
  const [state, formAction] = useActionState(loginAction, initialLoginState);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="mt-8">
      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="username">{t("login.username")}</Label>
          <Input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder={t("login.usernamePlaceholder")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">{t("login.password")}</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••"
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
        </div>

        <FormError message={state.error} />

        <SubmitButton
          size="lg"
          className="w-full"
          pendingLabel={t("login.pending")}
        >
          {t("login.submit")}
        </SubmitButton>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/60 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <KeyRound className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {t("login.demo.title")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("login.demo.use")} <span className="font-mono text-foreground">dony</span> /{" "}
              <span className="font-mono text-foreground">123456</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setUsername("dony");
              setPassword("123456");
            }}
            className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t("login.demo.fill")}
          </button>
        </div>
      </div>
    </div>
  );
}
