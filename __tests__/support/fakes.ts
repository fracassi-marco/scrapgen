import type { AuthGateway } from "../../domain/auth/auth-gateway.ts";
import { ValidationError } from "../../domain/shared/errors.ts";
import type { Scrap } from "../../domain/scrap/scrap.ts";
import type { ScrapRepository } from "../../domain/scrap/scrap-repository.ts";
import type {
  GenerationAssignment,
} from "../../domain/generation/generation.ts";
import type {
  Generation,
} from "../../domain/generation/generation.ts";
import type { GenerationRepository } from "../../domain/generation/generation-repository.ts";
import type { ImageGenerator } from "../../domain/generation/image-generator.ts";
import type { Creation } from "../../domain/creation/creation.ts";
import type { CreationRepository } from "../../domain/creation/creation-repository.ts";
import type {
  Clock,
  GeneratedImage,
  IdGenerator,
  ImageStorage,
  ImageUpload,
  LogContext,
  Logger,
  StoredImage,
} from "../../domain/shared/ports.ts";
import type { User } from "../../domain/user/user.ts";
import type { UserSettings } from "../../domain/user/user-settings.ts";
import type { UserSettingsRepository } from "../../domain/user/user-settings-repository.ts";

export class InMemoryUserSettingsRepository implements UserSettingsRepository {
  private readonly items = new Map<string, UserSettings>();

  async find(userId: string): Promise<UserSettings | null> {
    return this.items.get(userId) ?? null;
  }

  async save(settings: UserSettings): Promise<void> {
    this.items.set(settings.userId, settings);
  }
}

export class InMemoryScrapRepository implements ScrapRepository {
  readonly items: Scrap[] = [];

  async create(scrap: Scrap): Promise<void> {
    this.items.push(scrap);
  }

  async update(scrap: Scrap): Promise<void> {
    const index = this.items.findIndex(
      (item) => item.id === scrap.id && item.userId === scrap.userId,
    );
    if (index >= 0) {
      this.items[index] = scrap;
    }
  }

  async delete(id: string, userId: string): Promise<void> {
    const index = this.items.findIndex(
      (item) => item.id === id && item.userId === userId,
    );
    if (index >= 0) {
      this.items.splice(index, 1);
    }
  }

  async findById(id: string, userId: string): Promise<Scrap | null> {
    return (
      this.items.find((item) => item.id === id && item.userId === userId) ??
      null
    );
  }

  async listByUser(userId: string): Promise<readonly Scrap[]> {
    return this.items.filter((scrap) => scrap.userId === userId);
  }

  async findByIds(
    ids: readonly string[],
    userId: string,
  ): Promise<readonly Scrap[]> {
    const wanted = new Set(ids);
    return this.items.filter(
      (scrap) => scrap.userId === userId && wanted.has(scrap.id),
    );
  }
}

export class FailingScrapRepository extends InMemoryScrapRepository {
  override async create(): Promise<void> {
    throw new Error("database unavailable");
  }

  override async delete(): Promise<void> {
    throw new Error("database unavailable");
  }
}

export class InMemoryCreationRepository implements CreationRepository {
  readonly items: Creation[] = [];

  async create(creation: Creation): Promise<void> {
    this.items.push(creation);
  }

  async update(creation: Creation): Promise<void> {
    const index = this.items.findIndex(
      (item) => item.id === creation.id && item.userId === creation.userId,
    );
    if (index >= 0) {
      this.items[index] = creation;
    }
  }

  async delete(id: string, userId: string): Promise<void> {
    const index = this.items.findIndex(
      (item) => item.id === id && item.userId === userId,
    );
    if (index >= 0) {
      this.items.splice(index, 1);
    }
  }

  async listByUser(userId: string): Promise<readonly Creation[]> {
    return this.items.filter((creation) => creation.userId === userId);
  }

  async findById(id: string, userId: string): Promise<Creation | null> {
    return (
      this.items.find(
        (creation) => creation.id === id && creation.userId === userId,
      ) ?? null
    );
  }
}

export class FailingCreationRepository extends InMemoryCreationRepository {
  override async create(): Promise<void> {
    throw new Error("database unavailable");
  }

  override async delete(): Promise<void> {
    throw new Error("database unavailable");
  }
}

export class InMemoryGenerationRepository implements GenerationRepository {
  readonly items: Generation[] = [];

  async create(generation: Generation): Promise<void> {
    this.items.push(generation);
  }

  async isImageReferenced(imageKey: string, userId: string): Promise<boolean> {
    return this.items.some(
      (generation) =>
        generation.userId === userId &&
        (generation.creationImageKey === imageKey ||
          generation.components.some(
            (component) => component.scrapImageKey === imageKey,
          )),
    );
  }

  async listByUser(userId: string): Promise<readonly Generation[]> {
    return this.items.filter((generation) => generation.userId === userId);
  }

  async findById(id: string, userId: string): Promise<Generation | null> {
    return (
      this.items.find(
        (generation) => generation.id === id && generation.userId === userId,
      ) ?? null
    );
  }
}

export class FailingGenerationRepository extends InMemoryGenerationRepository {
  override async create(): Promise<void> {
    throw new Error("database unavailable");
  }
}

type StoredFile = {
  bytes: Uint8Array;
  contentType: string;
  filename: string;
  size: number;
};

export class FakeImageStorage implements ImageStorage {
  readonly files = new Map<string, StoredFile>();
  readonly putCalls: { key: string; file: StoredFile }[] = [];
  readonly deleteCalls: string[] = [];

  async put(key: string, image: ImageUpload): Promise<void> {
    const file = {
      bytes: image.bytes,
      contentType: image.contentType,
      filename: image.filename,
      size: image.size,
    };
    this.files.set(key, file);
    this.putCalls.push({ key, file });
  }

  async get(key: string): Promise<StoredImage> {
    const file = this.files.get(key);
    if (!file) {
      throw new Error(`missing file: ${key}`);
    }
    return { bytes: file.bytes, contentType: file.contentType };
  }

  async delete(key: string): Promise<void> {
    this.files.delete(key);
    this.deleteCalls.push(key);
  }
}

export class FailingImageStorage extends FakeImageStorage {
  override async put(): Promise<void> {
    throw new Error("storage unavailable");
  }
}

export class SequenceIds implements IdGenerator {
  private current = 0;

  next(): string {
    this.current += 1;
    return `id-${this.current}`;
  }
}

export const fixedClock: Clock = {
  now: () => new Date("2026-03-01T09:30:00.000Z"),
};

export type LogEntry = {
  level: "debug" | "info" | "warn" | "error";
  context: LogContext;
  message: string;
};

export class RecordingLogger implements Logger {
  readonly entries: LogEntry[] = [];

  debug(context: LogContext, message: string): void {
    this.entries.push({ level: "debug", context, message });
  }

  info(context: LogContext, message: string): void {
    this.entries.push({ level: "info", context, message });
  }

  warn(context: LogContext, message: string): void {
    this.entries.push({ level: "warn", context, message });
  }

  error(context: LogContext, message: string): void {
    this.entries.push({ level: "error", context, message });
  }

  messages(level: LogEntry["level"]): string[] {
    return this.entries
      .filter((entry) => entry.level === level)
      .map((entry) => entry.message);
  }
}

export class FakeImageGenerator implements ImageGenerator {
  readonly requests: { creation: Creation; assignments: readonly GenerationAssignment[] }[] =
    [];
  failWith: Error | null = null;

  async generate(request: {
    creation: Creation;
    assignments: readonly GenerationAssignment[];
  }): Promise<GeneratedImage> {
    this.requests.push(request);
    if (this.failWith) {
      throw this.failWith;
    }
    return {
      bytes: new Uint8Array([1, 2, 3]),
      contentType: "image/jpeg",
    };
  }
}

export class FakeAuthGateway implements AuthGateway {
  readonly accounts: { user: User; password: string }[] = [];

  async signUp(email: string, password: string): Promise<User> {
    if (this.accounts.some((account) => account.user.email === email)) {
      throw new ValidationError("auth.emailTaken", "Email taken.");
    }
    const user: User = { id: `id-${this.accounts.length + 1}`, email };
    this.accounts.push({ user, password });
    return user;
  }

  async signIn(email: string, password: string): Promise<User | null> {
    return (
      this.accounts.find(
        (account) =>
          account.user.email === email && account.password === password,
      )?.user ?? null
    );
  }
}

export const user: User = { id: "user-1", email: "dony@example.com" };

export function imageUpload(
  overrides: Partial<ImageUpload> = {},
): ImageUpload {
  return {
    bytes: new Uint8Array([9, 8, 7]),
    contentType: "image/jpeg",
    filename: "photo.jpg",
    size: 3,
    ...overrides,
  };
}
