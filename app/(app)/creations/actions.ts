"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import {
  parseCreationForm,
  parseCreationUpdateForm,
} from "@/infrastructure/forms/creation-form.ts";

function revalidateCreationViews(): void {
  revalidatePath("/creations");
  revalidatePath("/generate");
  revalidatePath("/dashboard");
}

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

  revalidateCreationViews();
  redirect("/creations");
}

export async function updateCreationAction(
  creationId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  try {
    const form = parseCreationUpdateForm(formData);
    await useCases.updateCreation({ actor: user, creationId, ...form });
  } catch (error) {
    return await toFormError(
      error,
      services.logger,
      { action: "updateCreation", userId: user.id, creationId },
      "creations.edit.failed",
    );
  }

  revalidateCreationViews();
  revalidatePath(`/creations/${creationId}`);
  redirect(`/creations/${encodeURIComponent(creationId)}`);
}

export async function deleteCreationAction(creationId: string): Promise<FormState> {
  const user = await requireUser();

  try {
    await useCases.deleteCreation({ actor: user, creationId });
  } catch (error) {
    return await toFormError(
      error,
      services.logger,
      { action: "deleteCreation", userId: user.id, creationId },
      "creations.delete.failed",
    );
  }

  revalidateCreationViews();
  revalidatePath("/generations");
  redirect("/creations");
}
