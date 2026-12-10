"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import {
  parseScrapForm,
  parseScrapUpdateForm,
} from "@/infrastructure/forms/scrap-form.ts";

function revalidateScrapViews(): void {
  revalidatePath("/scraps");
  revalidatePath("/generate");
  revalidatePath("/dashboard");
}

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

  revalidateScrapViews();
  redirect("/scraps");
}

export async function updateScrapAction(
  scrapId: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();

  try {
    const form = parseScrapUpdateForm(formData);
    await useCases.updateScrap({ actor: user, scrapId, ...form });
  } catch (error) {
    return await toFormError(
      error,
      services.logger,
      { action: "updateScrap", userId: user.id, scrapId },
      "scraps.edit.failed",
    );
  }

  revalidateScrapViews();
  redirect("/scraps");
}

export async function deleteScrapAction(scrapId: string): Promise<FormState> {
  const user = await requireUser();

  try {
    await useCases.deleteScrap({ actor: user, scrapId });
  } catch (error) {
    return await toFormError(
      error,
      services.logger,
      { action: "deleteScrap", userId: user.id, scrapId },
      "scraps.delete.failed",
    );
  }

  revalidateScrapViews();
  revalidatePath("/generations");
  redirect("/scraps");
}
