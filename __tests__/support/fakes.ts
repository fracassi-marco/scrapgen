import type { Authenticator } from "../../domain/auth/authenticator.ts";
import type { Fabric } from "../../domain/fabric/fabric.ts";
import type { FabricRepository } from "../../domain/fabric/fabric-repository.ts";
import type {
  GenerationAssignment,
} from "../../domain/generation/generation.ts";
import type {
  Generation,
} from "../../domain/generation/generation.ts";
import type { GenerationRepository } from "../../domain/generation/generation-repository.ts";
import type { ImageGenerator } from "../../domain/generation/image-generator.ts";
import type { Pattern } from "../../domain/pattern/pattern.ts";
import type { PatternRepository } from "../../domain/pattern/pattern-repository.ts";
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

export class InMemoryFabricRepository implements FabricRepository {
  readonly items: Fabric[] = [];

  async create(fabric: Fabric): Promise<void> {
    this.items.push(fabric);
  }

  async listByUser(userId: string): Promise<readonly Fabric[]> {
    return this.items.filter((fabric) => fabric.userId === userId);
  }

  async findByIds(
    ids: readonly string[],
    userId: string,
  ): Promise<readonly Fabric[]> {
    const wanted = new Set(ids);
    return this.items.filter(
      (fabric) => fabric.userId === userId && wanted.has(fabric.id),
    );
  }
}

export class FailingFabricRepository extends InMemoryFabricRepository {
  override async create(): Promise<void> {
    throw new Error("database unavailable");
  }
}

export class InMemoryPatternRepository implements PatternRepository {
  readonly items: Pattern[] = [];

  async create(pattern: Pattern): Promise<void> {
    this.items.push(pattern);
  }

  async listByUser(userId: string): Promise<readonly Pattern[]> {
    return this.items.filter((pattern) => pattern.userId === userId);
  }

  async findById(id: string, userId: string): Promise<Pattern | null> {
    return (
      this.items.find(
        (pattern) => pattern.id === id && pattern.userId === userId,
      ) ?? null
    );
  }
}

export class FailingPatternRepository extends InMemoryPatternRepository {
  override async create(): Promise<void> {
    throw new Error("database unavailable");
  }
}

export class InMemoryGenerationRepository implements GenerationRepository {
  readonly items: Generation[] = [];

  async create(generation: Generation): Promise<void> {
    this.items.push(generation);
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
  readonly requests: { pattern: Pattern; assignments: readonly GenerationAssignment[] }[] =
    [];
  failWith: Error | null = null;

  async generate(request: {
    pattern: Pattern;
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

export class FakeAuthenticator implements Authenticator {
  username = "dony";
  password = "123456";
  readonly userId = "user-dony";

  async verify(username: string, password: string): Promise<User | null> {
    if (username === this.username && password === this.password) {
      return { id: this.userId, username };
    }
    return null;
  }
}

export const user: User = { id: "user-1", username: "dony" };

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
