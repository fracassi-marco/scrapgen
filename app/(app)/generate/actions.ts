"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toFormError } from "@/app/action-utils";
import type { FormState } from "@/app/form-state";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { readString } from "@/infrastructure/forms/form-fields.ts";

export async function generateItemAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const creationId = readString(formData, "creationId");

  if (!creationId) {
    const t = await getTranslator();
    return { error: t("generate.chooseCreation") };
  }

  let generationId: string | null = null;

  try {
    const creation = await useCases.getCreation({ actor: user, creationId });
    const selections = creation.components.map((component) => ({
      componentId: component.id,
      scrapId: readString(formData, `scrap:${component.id}`),
    }));

    if (selections.some((selection) => !selection.scrapId)) {
      const t = await getTranslator();
      return { error: t("generate.chooseScraps") };
    }

    const generation = await useCases.generateItem({
      actor: user,
      creationId,
      title: readString(formData, "title"),
      selections,
    });
    generationId = generation.id;
  } catch (error) {
    return await toFormError(
      error,
      services.logger,
      { action: "generateItem", userId: user.id, creationId },
      "generate.failed",
    );
  }

  revalidatePath("/generations");
  revalidatePath("/dashboard");
  revalidatePath("/generate");
  redirect(`/generations/${generationId}`);
}
