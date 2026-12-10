import { ValidationError } from "../shared/errors.ts";

export type Fabric = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  color: string;
  imageKey: string;
  createdAt: Date;
}>;

export type CreateFabricInput = Readonly<{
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

export function createFabric(input: CreateFabricInput): Fabric {
  const id = input.id.trim();
  if (!id) {
    throw new ValidationError("Fabric id is required.");
  }

  const userId = input.userId.trim();
  if (!userId) {
    throw new ValidationError("Fabric owner is required.");
  }

  const name = input.name.trim();
  if (!name) {
    throw new ValidationError("Fabric name is required.");
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new ValidationError(
      `Fabric name must be ${MAX_NAME_LENGTH} characters or fewer.`,
    );
  }

  const description = input.description.trim();
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new ValidationError(
      `Fabric description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
    );
  }

  const color = input.color.trim();
  if (color.length > MAX_COLOR_LENGTH) {
    throw new ValidationError(
      `Fabric color must be ${MAX_COLOR_LENGTH} characters or fewer.`,
    );
  }

  const imageKey = input.imageKey.trim();
  if (!imageKey) {
    throw new ValidationError("A fabric image is required.");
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
