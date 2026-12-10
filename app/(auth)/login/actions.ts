"use server";

import { redirect } from "next/navigation";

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
    return {
      error: "Incorrect username or password. Use the demo credentials below.",
    };
  }

  await setSessionCookie(user);
  redirect("/dashboard");
}
