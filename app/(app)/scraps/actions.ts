"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import { parseScrapForm } from "@/infrastructure/forms/scrap-form.ts";

export async function createScrapAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  try {
    const form = await parseScrapForm(formData);
    await useCases.createScrap({ actor: user, ...form });
  } catch (error) {
    return await toFormError(
      error,
      services.logger,
      { action: "createScrap", userId: user.id },
      "scraps.form.failed",
    );
  }

  revalidatePath("/scraps");
  revalidatePath("/generate");
  revalidatePath("/dashboard");
  redirect("/scraps");
}
