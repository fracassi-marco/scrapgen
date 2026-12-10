export type SettingsState = {
  error: string | null;
  saved: boolean;
  message?: string;
};

export const initialSettingsState: SettingsState = {
  error: null,
  saved: false,
};
