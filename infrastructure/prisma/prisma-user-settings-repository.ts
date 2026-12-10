import type { PrismaClient } from "@prisma/client";

import { isLanguagePreference } from "../../domain/user/locale.ts";
import type { UserSettings } from "../../domain/user/user-settings.ts";
import type { UserSettingsRepository } from "../../domain/user/user-settings-repository.ts";

export class PrismaUserSettingsRepository implements UserSettingsRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async find(userId: string): Promise<UserSettings | null> {
    const row = await this.prisma.userSettings.findUnique({
      where: { userId },
    });
    if (!row || !isLanguagePreference(row.language)) {
      return null;
    }
    return { userId: row.userId, language: row.language };
  }

  async save(settings: UserSettings): Promise<void> {
    await this.prisma.userSettings.upsert({
      where: { userId: settings.userId },
      create: { userId: settings.userId, language: settings.language },
      update: { language: settings.language },
    });
  }
}
