export type LogContext = Readonly<Record<string, unknown>>;

export type Logger = {
  debug(context: LogContext, message: string): void;
  info(context: LogContext, message: string): void;
  warn(context: LogContext, message: string): void;
  error(context: LogContext, message: string): void;
};

export type IdGenerator = {
  next(): string;
};

export type Clock = {
  now(): Date;
};

export type ImageUpload = Readonly<{
  bytes: Uint8Array;
  contentType: string;
  filename: string;
  size: number;
}>;

export type StoredImage = Readonly<{
  bytes: Uint8Array;
  contentType: string;
}>;

export type ImageStorage = {
  put(key: string, image: ImageUpload): Promise<void>;
  get(key: string): Promise<StoredImage>;
  delete(key: string): Promise<void>;
};

export type GeneratedImage = Readonly<{
  bytes: Uint8Array;
  contentType: string;
}>;
