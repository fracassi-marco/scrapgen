"use server";

import { redirect } from "next/navigation";

import type { FormState } from "@/app/form-state";
import { toFormError } from "@/app/action-utils";
import { ValidationError } from "@/domain/shared/errors";
import { useCases, services } from "@/infrastructure/container.ts";
import { readString } from "@/infrastructure/forms/form-fields.ts";

export async function registerAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const password = readString(formData, "password");

  try {
    if (password !== readString(formData, "confirmPassword")) {
      throw new ValidationError(
        "auth.passwordMismatch",
        "The two passwords do not match.",
      );
    }
    await useCases.register({
      email: readString(formData, "email"),
      password,
    });
  } catch (error) {
    return toFormError(error, services.logger, {}, "register.failed");
  }

  redirect("/dashboard");
}
