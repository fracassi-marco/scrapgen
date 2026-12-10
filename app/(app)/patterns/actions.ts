"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import { parsePatternForm } from "@/infrastructure/forms/pattern-form.ts";

export async function createPatternAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  try {
    const form = await parsePatternForm(formData);
    await useCases.createPattern({ actor: user, ...form });
  } catch (error) {
    return toFormError(
      error,
      services.logger,
      { action: "createPattern", userId: user.id },
      "Could not add the pattern. Please try again.",
    );
  }

  revalidatePath("/patterns");
  revalidatePath("/generate");
  revalidatePath("/dashboard");
  redirect("/patterns");
}
