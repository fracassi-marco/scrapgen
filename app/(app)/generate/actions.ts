"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import { readString } from "@/infrastructure/forms/form-fields.ts";

export async function generateItemAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const patternId = readString(formData, "patternId");

  if (!patternId) {
    return { error: "Choose a pattern to generate." };
  }

  let generationId: string | null = null;

  try {
    const pattern = await useCases.getPattern({ actor: user, patternId });
    const selections = pattern.components.map((component) => ({
      componentId: component.id,
      fabricId: readString(formData, `fabric:${component.id}`),
    }));

    if (selections.some((selection) => !selection.fabricId)) {
      return { error: "Choose a fabric for every component." };
    }

    const generation = await useCases.generateItem({
      actor: user,
      patternId,
      selections,
    });
    generationId = generation.id;
  } catch (error) {
    return toFormError(
      error,
      services.logger,
      { action: "generateItem", userId: user.id, patternId },
      "Could not generate the study. Please try again.",
    );
  }

  revalidatePath("/generations");
  revalidatePath("/dashboard");
  revalidatePath("/generate");
  redirect(`/generations/${generationId}`);
}
