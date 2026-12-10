import type { User } from "../domain/user/user.ts";
import {
  defaultUserSettings,
  type UserSettings,
} from "../domain/user/user-settings.ts";
import type { UserSettingsRepository } from "../domain/user/user-settings-repository.ts";

export type GetUserSettingsDeps = Readonly<{
  settings: UserSettingsRepository;
}>;

export type GetUserSettingsCommand = Readonly<{
  actor: User;
}>;

export function getUserSettingsUseCase(deps: GetUserSettingsDeps) {
  return async (command: GetUserSettingsCommand): Promise<UserSettings> => {
    const saved = await deps.settings.find(command.actor.id);
    return saved ?? defaultUserSettings(command.actor.id);
  };
}
