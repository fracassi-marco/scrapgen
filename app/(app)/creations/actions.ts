"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import { parseCreationForm } from "@/infrastructure/forms/creation-form.ts";

export async function createCreationAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  try {
    const form = await parseCreationForm(formData);
    await useCases.createCreation({ actor: user, ...form });
  } catch (error) {
    return await toFormError(
      error,
      services.logger,
      { action: "createCreation", userId: user.id },
      "creations.form.failed",
    );
  }

  revalidatePath("/creations");
  revalidatePath("/generate");
  revalidatePath("/dashboard");
  redirect("/creations");
}
