"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import { parseFabricForm } from "@/infrastructure/forms/fabric-form.ts";

export async function createFabricAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  try {
    const form = await parseFabricForm(formData);
    await useCases.createFabric({ actor: user, ...form });
  } catch (error) {
    return toFormError(
      error,
      services.logger,
      { action: "createFabric", userId: user.id },
      "Could not add the fabric. Please try again.",
    );
  }

  revalidatePath("/fabrics");
  revalidatePath("/generate");
  revalidatePath("/dashboard");
  redirect("/fabrics");
}
