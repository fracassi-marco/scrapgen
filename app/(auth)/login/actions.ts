"use server";

import { redirect } from "next/navigation";

import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { readString } from "@/infrastructure/forms/form-fields.ts";
import { useCases } from "@/infrastructure/container.ts";
import { setSessionCookie } from "@/infrastructure/auth/session.ts";
import type { LoginState } from "./login-state.ts";

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const user = await useCases.signIn({
    username: readString(formData, "username"),
    password: readString(formData, "password"),
  });

  if (!user) {
    const t = await getTranslator();
    return { error: t("login.invalid") };
  }

  await setSessionCookie(user);
  redirect("/dashboard");
}
