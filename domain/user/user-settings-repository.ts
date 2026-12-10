import type { UserSettings } from "./user-settings.ts";

export type UserSettingsRepository = {
  find(userId: string): Promise<UserSettings | null>;
  save(settings: UserSettings): Promise<void>;
};
