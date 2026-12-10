"use server";

import { revalidatePath } from "next/cache";

import { toFormError } from "@/app/action-utils";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { services, useCases } from "@/infrastructure/container.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { readString } from "@/infrastructure/forms/form-fields.ts";
import type { SettingsState } from "./settings-state.ts";

export async function updateSettingsAction(
  _previous: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const user = await requireUser();

  try {
    await useCases.updateUserSettings({
      actor: user,
      language: readString(formData, "language"),
    });
  } catch (error) {
    const { error: message } = await toFormError(
      error,
      services.logger,
      { action: "updateSettings", userId: user.id },
      "settings.failed",
    );
    return { error: message, saved: false };
  }

  // The language changes every page, so refresh the whole tree.
  revalidatePath("/", "layout");
  const t = await getTranslator();
  return { error: null, saved: true, message: t("settings.saved") };
}
