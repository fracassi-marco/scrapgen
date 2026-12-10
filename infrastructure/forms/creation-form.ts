import { z } from "zod";

import { MATERIAL_UNITS, type MaterialUnit } from "../../domain/creation/creation.ts";
import type {
  CreateCreationComponentCommand,
  CreateCreationMaterialCommand,
} from "../../usecase/create-creation.ts";
import { ValidationError } from "../../domain/shared/errors.ts";
import type { ImageUpload } from "../../domain/shared/ports.ts";
import { removeUniformBackground } from "../images/object-mask.ts";
import {
  firstIssueError,
  readImageField,
  readString,
  readStrings,
} from "./form-fields.ts";

const creationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "creation.nameRequired")
    .max(120, "creation.nameTooLong"),
  description: z
    .string()
    .trim()
    .max(600, "form.descriptionTooLong"),
});

export type CreationDetailsForm = Readonly<{
  name: string;
  description: string;
  components: readonly CreateCreationComponentCommand[];
  materials: readonly CreateCreationMaterialCommand[];
}>;

export type CreationForm = CreationDetailsForm &
  Readonly<{
    photo: ImageUpload;
  }>;

export function parseCreationUpdateForm(
  formData: FormData,
): CreationDetailsForm {
  const parsed = creationSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
  });

  if (!parsed.success) {
    throw firstIssueError(parsed);
  }

  return {
    name: parsed.data.name,
    description: parsed.data.description,
    components: parseComponents(formData),
    materials: parseMaterials(formData),
  };
}

function parseComponents(
  formData: FormData,
): readonly CreateCreationComponentCommand[] {
  const names = readStrings(formData, "componentName");
  const locations = readStrings(formData, "componentLocation");

  const components: CreateCreationComponentCommand[] = [];
  for (let index = 0; index < names.length; index += 1) {
    const name = names[index]?.trim() ?? "";
    if (!name) {
      continue;
    }
    components.push({ name, location: locations[index]?.trim() ?? "" });
  }

  if (components.length === 0) {
    throw new ValidationError(
      "creation.componentsRequired",
      "Add at least one component to the creation.",
    );
  }
  return components;
}

function parseMaterials(
  formData: FormData,
): readonly CreateCreationMaterialCommand[] {
  const names = readStrings(formData, "materialName");
  const quantities = readStrings(formData, "materialQuantity");
  const units = readStrings(formData, "materialUnit");

  const materials: CreateCreationMaterialCommand[] = [];
  for (let index = 0; index < names.length; index += 1) {
    const name = names[index]?.trim() ?? "";
    const rawQuantity = quantities[index]?.trim() ?? "";
    // A completely empty row is just an unused line in the form.
    if (!name && !rawQuantity) {
      continue;
    }

    const unit = units[index]?.trim() ?? "";
    materials.push({
      name,
      quantity: parseQuantity(rawQuantity),
      unit: isMaterialUnit(unit) ? unit : invalidUnit(name),
    });
  }
  return materials;
}

function parseQuantity(value: string): number {
  // Accept the decimal comma used in Italian ("2,5").
  const parsed = Number(value.replace(",", "."));
  return value === "" ? Number.NaN : parsed;
}

function isMaterialUnit(value: string): value is MaterialUnit {
  return (MATERIAL_UNITS as readonly string[]).includes(value);
}

function invalidUnit(name: string): never {
  throw new ValidationError(
    "creation.materialUnitInvalid",
    `Material "${name}" has an invalid unit.`,
    { name },
  );
}

async function withoutBackground(photo: ImageUpload): Promise<ImageUpload> {
  const png = await removeUniformBackground(photo.bytes);
  if (!png) {
    throw new ValidationError(
      "image.backgroundNotRemovable",
      "The photo has no uniform background to remove.",
    );
  }
  return {
    bytes: new Uint8Array(png),
    contentType: "image/png",
    filename: photo.filename.replace(/\.[^.]+$/, "") + ".png",
    size: png.length,
  };
}

export async function parseCreationForm(
  formData: FormData,
): Promise<CreationForm> {
  const details = parseCreationUpdateForm(formData);
  const photo = await readImageField(formData, "photo", "creation");

  if (formData.get("removeBackground") !== "on") {
    return { ...details, photo };
  }
  return { ...details, photo: await withoutBackground(photo) };
}
