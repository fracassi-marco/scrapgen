import { ValidationError } from "../domain/shared/errors.ts";
import type { Logger } from "../domain/shared/ports.ts";
import { isLanguagePreference } from "../domain/user/locale.ts";
import type { User } from "../domain/user/user.ts";
import type { UserSettings } from "../domain/user/user-settings.ts";
import type { UserSettingsRepository } from "../domain/user/user-settings-repository.ts";

export type UpdateUserSettingsDeps = Readonly<{
  settings: UserSettingsRepository;
  logger: Logger;
}>;

export type UpdateUserSettingsCommand = Readonly<{
  actor: User;
  language: string;
}>;

export function updateUserSettingsUseCase(deps: UpdateUserSettingsDeps) {
  return async (command: UpdateUserSettingsCommand): Promise<UserSettings> => {
    if (!isLanguagePreference(command.language)) {
      throw new ValidationError(
        "settings.languageUnsupported",
        "Unsupported language.",
      );
    }

    const settings: UserSettings = {
      userId: command.actor.id,
      language: command.language,
    };
    await deps.settings.save(settings);

    deps.logger.info(
      { userId: settings.userId, language: settings.language },
      "user settings updated",
    );
    return settings;
  };
}
