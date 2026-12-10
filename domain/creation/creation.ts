import { ValidationError } from "../shared/errors.ts";

export type CreationComponent = Readonly<{
  id: string;
  name: string;
  /** Free-text description of where the component sits on the photo. */
  location: string;
  position: number;
}>;

export const MATERIAL_UNITS = ["m2", "m", "pcs"] as const;

export type MaterialUnit = (typeof MATERIAL_UNITS)[number];

/** A fabric or accessory needed to make the creation (e.g. 5 m² of fabric). */
type Material = Readonly<{
  id: string;
  name: string;
  quantity: number;
  unit: MaterialUnit;
  position: number;
}>;

export type Creation = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  imageKey: string;
  components: readonly CreationComponent[];
  materials: readonly Material[];
  createdAt: Date;
}>;

type MaterialInput = Readonly<{
  id: string;
  name: string;
  quantity: number;
  unit: MaterialUnit;
}>;

type CreationComponentInput = Readonly<{
  id: string;
  name: string;
  location?: string;
}>;

export type CreateCreationInput = Readonly<{
  id: string;
  userId: string;
  name: string;
  description: string;
  imageKey: string;
  components: readonly CreationComponentInput[];
  materials?: readonly MaterialInput[];
  createdAt: Date;
}>;

export type CreationChanges = Readonly<{
  name: string;
  description: string;
  components: readonly CreationComponentInput[];
  materials: readonly MaterialInput[];
}>;

const MAX_MATERIALS = 20;
const MAX_MATERIAL_NAME_LENGTH = 80;
const MAX_MATERIAL_QUANTITY = 100_000;
const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 600;
const MAX_COMPONENT_NAME_LENGTH = 80;
/** The image model takes the photo plus at most three fabric references. */
export const MAX_COMPONENTS = 3;
const MAX_COMPONENT_LOCATION_LENGTH = 160;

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

    const location = (component.location ?? "").trim();
    if ([...location].length > MAX_COMPONENT_LOCATION_LENGTH) {
      throw new ValidationError(
        "creation.componentLocationTooLong",
        `Component locations must be ${MAX_COMPONENT_LOCATION_LENGTH} characters or fewer.`,
        { max: MAX_COMPONENT_LOCATION_LENGTH },
      );
    }
    // With several components the generator needs to know which is which.
    if (!location && input.components.length > 1) {
      throw new ValidationError(
        "creation.componentLocationRequired",
        `Describe where "${componentName}" is on the photo.`,
        { name: componentName },
      );
    }

    return {
      id: componentId,
      name: componentName,
      location,
      position: index,
    };
  });

  const materials = normalizeMaterials(input.materials ?? []);

  return {
    id,
    userId,
    name,
    description,
    imageKey,
    components,
    materials,
    createdAt: input.createdAt,
  };
}

/** Applies edits to a creation; its photo and owner never change. */
export function updateCreation(
  creation: Creation,
  changes: CreationChanges,
): Creation {
  return createCreation({ ...creation, ...changes });
}

function normalizeMaterials(
  inputs: readonly MaterialInput[],
): readonly Material[] {
  if (inputs.length > MAX_MATERIALS) {
    throw new ValidationError(
      "creation.tooManyMaterials",
      `A creation can list at most ${MAX_MATERIALS} materials.`,
      { max: MAX_MATERIALS },
    );
  }

  return inputs.map((input, index) => {
    const id = input.id.trim();
    if (!id) {
      throw new ValidationError(
        "creation.materialIdMissing",
        `Material ${index + 1} is missing its id.`,
        { index: index + 1 },
      );
    }

    const name = input.name.trim();
    if (!name) {
      throw new ValidationError(
        "creation.materialNameRequired",
        `Material ${index + 1} needs a name.`,
        { index: index + 1 },
      );
    }
    if (name.length > MAX_MATERIAL_NAME_LENGTH) {
      throw new ValidationError(
        "creation.materialNameTooLong",
        `Material names must be ${MAX_MATERIAL_NAME_LENGTH} characters or fewer.`,
        { max: MAX_MATERIAL_NAME_LENGTH },
      );
    }

    if (!(MATERIAL_UNITS as readonly unknown[]).includes(input.unit)) {
      throw new ValidationError(
        "creation.materialUnitInvalid",
        `Material "${name}" has an invalid unit.`,
        { name },
      );
    }

    const { quantity } = input;
    if (
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      quantity > MAX_MATERIAL_QUANTITY
    ) {
      throw new ValidationError(
        "creation.materialQuantityInvalid",
        `Material "${name}" needs a quantity greater than zero.`,
        { name },
      );
    }
    if (input.unit === "pcs" && !Number.isInteger(quantity)) {
      throw new ValidationError(
        "creation.materialPiecesWhole",
        `Material "${name}" must be a whole number of pieces.`,
        { name },
      );
    }

    return { id, name, quantity, unit: input.unit, position: index };
  });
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

