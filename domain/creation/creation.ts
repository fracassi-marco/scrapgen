import { ValidationError } from "../shared/errors.ts";

export type CreationRegion = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
}>;

export type CreationComponent = Readonly<{
  id: string;
  name: string;
  region: CreationRegion;
  position: number;
}>;

export type Creation = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  imageKey: string;
  components: readonly CreationComponent[];
  createdAt: Date;
}>;

type CreationComponentInput = Readonly<{
  id: string;
  name: string;
  region?: Partial<CreationRegion>;
}>;

export type CreateCreationInput = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  imageKey: string;
  components: readonly CreationComponentInput[];
  createdAt: Date;
}>;

const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 600;
const MAX_COMPONENT_NAME_LENGTH = 80;
const MAX_COMPONENTS = 8;
const REGION_TOLERANCE = 1e-9;

export function createCreation(input: CreateCreationInput): Creation {
  const id = input.id.trim();
  if (!id) {
    throw new ValidationError("creation.idRequired", "Creation id is required.");
  }

  const userId = input.userId.trim();
  if (!userId) {
    throw new ValidationError("creation.ownerRequired", "Creation owner is required.");
  }

  const name = normalizeName(input.name);
  const description = input.description.trim();
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new ValidationError(
      "creation.descriptionTooLong",
      `Creation description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
      { max: MAX_DESCRIPTION_LENGTH },
    );
  }

  const imageKey = input.imageKey.trim();
  if (!imageKey) {
    throw new ValidationError("creation.imageRequired", "A creation image is required.");
  }

  if (input.components.length === 0) {
    throw new ValidationError(
      "creation.componentsRequired",
      "Add at least one component to the creation.",
    );
  }
  if (input.components.length > MAX_COMPONENTS) {
    throw new ValidationError(
      "creation.tooManyComponents",
      `A creation can have at most ${MAX_COMPONENTS} components.`,
      { max: MAX_COMPONENTS },
    );
  }

  const seenNames = new Set<string>();
  const components = input.components.map((component, index) => {
    const componentId = component.id.trim();
    if (!componentId) {
      throw new ValidationError(
        "creation.componentIdMissing",
        `Component ${index + 1} is missing its id.`,
        { index: index + 1 },
      );
    }

    const componentName = component.name.trim();
    if (!componentName) {
      throw new ValidationError(
        "creation.componentNameRequired",
        `Component ${index + 1} needs a name.`,
        { index: index + 1 },
      );
    }
    if (componentName.length > MAX_COMPONENT_NAME_LENGTH) {
      throw new ValidationError(
        "creation.componentNameTooLong",
        `Component names must be ${MAX_COMPONENT_NAME_LENGTH} characters or fewer.`,
        { max: MAX_COMPONENT_NAME_LENGTH },
      );
    }

    const normalizedName = componentName.toLowerCase();
    if (seenNames.has(normalizedName)) {
      throw new ValidationError(
        "creation.duplicateComponentName",
        `Duplicate component name: "${componentName}".`,
        { name: componentName },
      );
    }
    seenNames.add(normalizedName);

    const region = resolveRegion(component.region, index, input.components.length, componentName);

    return {
      id: componentId,
      name: componentName,
      region,
      position: index,
    };
  });

  return {
    id,
    userId,
    name,
    description,
    imageKey,
    components,
    createdAt: input.createdAt,
  };
}

function normalizeName(value: string): string {
  const name = value.trim();
  if (!name) {
    throw new ValidationError("creation.nameRequired", "Creation name is required.");
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new ValidationError(
      "creation.nameTooLong",
      `Creation name must be ${MAX_NAME_LENGTH} characters or fewer.`,
      { max: MAX_NAME_LENGTH },
    );
  }
  return name;
}

function resolveRegion(
  region: Partial<CreationRegion> | undefined,
  index: number,
  componentCount: number,
  componentName: string,
): CreationRegion {
  if (!region || Object.values(region).every((value) => value === undefined)) {
    return {
      x: 0,
      y: index / componentCount,
      width: 1,
      height: 1 / componentCount,
    };
  }

  const { x, y, width, height } = region;
  if (
    !isFiniteNumber(x) ||
    !isFiniteNumber(y) ||
    !isFiniteNumber(width) ||
    !isFiniteNumber(height)
  ) {
    throw new ValidationError(
      "creation.regionIncomplete",
      `Component "${componentName}" needs a complete area (X, Y, width and height).`,
      { name: componentName },
    );
  }

  if (
    x < 0 ||
    y < 0 ||
    width <= 0 ||
    height <= 0 ||
    x + width > 1 + REGION_TOLERANCE ||
    y + height > 1 + REGION_TOLERANCE
  ) {
    throw new ValidationError(
      "creation.regionOutside",
      `Component "${componentName}" area must fit inside the creation image.`,
      { name: componentName },
    );
  }

  return { x, y, width, height };
}

function isFiniteNumber(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
