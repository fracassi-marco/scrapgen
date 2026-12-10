import { ValidationError } from "../shared/errors.ts";

export type PatternRegion = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
}>;

export type PatternComponent = Readonly<{
  id: string;
  name: string;
  region: PatternRegion;
  position: number;
}>;

export type Pattern = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  imageKey: string;
  components: readonly PatternComponent[];
  createdAt: Date;
}>;

type PatternComponentInput = Readonly<{
  id: string;
  name: string;
  region?: Partial<PatternRegion>;
}>;

export type CreatePatternInput = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  imageKey: string;
  components: readonly PatternComponentInput[];
  createdAt: Date;
}>;

const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 600;
const MAX_COMPONENT_NAME_LENGTH = 80;
const MAX_COMPONENTS = 8;
const REGION_TOLERANCE = 1e-9;

export function createPattern(input: CreatePatternInput): Pattern {
  const id = input.id.trim();
  if (!id) {
    throw new ValidationError("Pattern id is required.");
  }

  const userId = input.userId.trim();
  if (!userId) {
    throw new ValidationError("Pattern owner is required.");
  }

  const name = normalizeName(input.name);
  const description = input.description.trim();
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new ValidationError(
      `Pattern description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
    );
  }

  const imageKey = input.imageKey.trim();
  if (!imageKey) {
    throw new ValidationError("A pattern image is required.");
  }

  if (input.components.length === 0) {
    throw new ValidationError("Add at least one component to the pattern.");
  }
  if (input.components.length > MAX_COMPONENTS) {
    throw new ValidationError(
      `A pattern can have at most ${MAX_COMPONENTS} components.`,
    );
  }

  const seenNames = new Set<string>();
  const components = input.components.map((component, index) => {
    const componentId = component.id.trim();
    if (!componentId) {
      throw new ValidationError(
        `Component ${index + 1} is missing its id.`,
      );
    }

    const componentName = component.name.trim();
    if (!componentName) {
      throw new ValidationError(
        `Component ${index + 1} needs a name.`,
      );
    }
    if (componentName.length > MAX_COMPONENT_NAME_LENGTH) {
      throw new ValidationError(
        `Component names must be ${MAX_COMPONENT_NAME_LENGTH} characters or fewer.`,
      );
    }

    const normalizedName = componentName.toLowerCase();
    if (seenNames.has(normalizedName)) {
      throw new ValidationError(
        `Duplicate component name: "${componentName}".`,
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
    throw new ValidationError("Pattern name is required.");
  }
  if (name.length > MAX_NAME_LENGTH) {
    throw new ValidationError(
      `Pattern name must be ${MAX_NAME_LENGTH} characters or fewer.`,
    );
  }
  return name;
}

function resolveRegion(
  region: Partial<PatternRegion> | undefined,
  index: number,
  componentCount: number,
  componentName: string,
): PatternRegion {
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
      `Component "${componentName}" needs a complete area (X, Y, width and height).`,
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
      `Component "${componentName}" area must fit inside the pattern image.`,
    );
  }

  return { x, y, width, height };
}

function isFiniteNumber(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
