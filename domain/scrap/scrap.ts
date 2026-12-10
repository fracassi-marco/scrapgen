import { ValidationError } from "../shared/errors.ts";

export type Scrap = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  color: string;
  imageKey: string;
  createdAt: Date;
}>;

export type CreateScrapInput = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  color: string;
  imageKey: string;
  createdAt: Date;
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
    imageKey,
    createdAt: input.createdAt,
  };
}
