import { ValidationError } from "../shared/errors.ts";

export const SCRAP_STATUSES = [
  "available",
  "low",
  "finished",
  "incoming",
] as const;

export type ScrapStatus = (typeof SCRAP_STATUSES)[number];

const DEFAULT_SCRAP_STATUS: ScrapStatus = "available";

export function isScrapStatus(value: unknown): value is ScrapStatus {
  return (SCRAP_STATUSES as readonly unknown[]).includes(value);
}

export type Scrap = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  color: string;
  status: ScrapStatus;
  imageKey: string;
  createdAt: Date;
}>;

export type CreateScrapInput = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  color: string;
  status?: ScrapStatus;
  imageKey: string;
  createdAt: Date;
}>;

export type ScrapChanges = Readonly<{
  name: string;
  description: string;
  color: string;
  status: ScrapStatus;
}>;

const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 600;
const MAX_COLOR_LENGTH = 80;

export function createScrap(input: CreateScrapInput): Scrap {
  const id = input.id.trim();
  if (!id) {
    throw new ValidationError("scrap.idRequired", "Scrap id is required.");
  }

  const userId = input.userId.trim();
  if (!userId) {
    throw new ValidationError("scrap.ownerRequired", "Scrap owner is required.");
  }

  const name = input.name.trim();
  if (!name) {
    throw new ValidationError("scrap.nameRequired", "Scrap name is required.");
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new ValidationError(
      "scrap.nameTooLong",
      `Scrap name must be ${MAX_NAME_LENGTH} characters or fewer.`,
      { max: MAX_NAME_LENGTH },
    );
  }

  const description = input.description.trim();
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new ValidationError(
      "scrap.descriptionTooLong",
      `Scrap description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
      { max: MAX_DESCRIPTION_LENGTH },
    );
  }

  const color = input.color.trim();
  if (color.length > MAX_COLOR_LENGTH) {
    throw new ValidationError(
      "scrap.colorTooLong",
      `Scrap color must be ${MAX_COLOR_LENGTH} characters or fewer.`,
      { max: MAX_COLOR_LENGTH },
    );
  }

  const status = input.status ?? DEFAULT_SCRAP_STATUS;
  if (!isScrapStatus(status)) {
    throw new ValidationError(
      "scrap.statusInvalid",
      "Scrap status must be available, low, finished or incoming.",
    );
  }

  const imageKey = input.imageKey.trim();
  if (!imageKey) {
    throw new ValidationError("scrap.imageRequired", "A scrap image is required.");
  }

  return {
    id,
    userId,
    name,
    description,
    color,
    status,
    imageKey,
    createdAt: input.createdAt,
  };
}

/** Applies edits to a scrap; identity, owner, photo and date never change. */
export function updateScrap(scrap: Scrap, changes: ScrapChanges): Scrap {
  return createScrap({ ...scrap, ...changes });
}
