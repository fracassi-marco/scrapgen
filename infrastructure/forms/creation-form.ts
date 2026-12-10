import { z } from "zod";

import type { CreateCreationComponentCommand } from "../../usecase/create-creation.ts";
import { ValidationError } from "../../domain/shared/errors.ts";
import type { ImageUpload } from "../../domain/shared/ports.ts";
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

export type CreationForm = Readonly<{
  name: string;
  description: string;
  photo: ImageUpload;
  components: readonly CreateCreationComponentCommand[];
}>;

export async function parseCreationForm(
  formData: FormData,
): Promise<CreationForm> {
  const parsed = creationSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
  });

  if (!parsed.success) {
    throw firstIssueError(parsed);
  }

  const names = readStrings(formData, "componentName");
  const xValues = readStrings(formData, "componentX");
  const yValues = readStrings(formData, "componentY");
  const widthValues = readStrings(formData, "componentWidth");
  const heightValues = readStrings(formData, "componentHeight");

  const components: CreateCreationComponentCommand[] = [];

  for (let index = 0; index < names.length; index += 1) {
    const name = names[index]?.trim() ?? "";
    if (!name) {
      continue;
    }

    const rawRegion = {
      x: xValues[index]?.trim() ?? "",
      y: yValues[index]?.trim() ?? "",
      width: widthValues[index]?.trim() ?? "",
      height: heightValues[index]?.trim() ?? "",
    };

    if (Object.values(rawRegion).every((value) => value === "")) {
      components.push({ name });
      continue;
    }

    components.push({ name, region: parseRegion(rawRegion, name) });
  }

  if (components.length === 0) {
    throw new ValidationError(
      "creation.componentsRequired",
      "Add at least one component to the creation.",
    );
  }

  const photo = await readImageField(formData, "photo", "creation");

  return {
    name: parsed.data.name,
    description: parsed.data.description,
    photo,
    components,
  };
}

function parseRegion(
  raw: { x: string; y: string; width: string; height: string },
  componentName: string,
): { x: number; y: number; width: number; height: number } {
  const values = {
    x: parsePercent(raw.x),
    y: parsePercent(raw.y),
    width: parsePercent(raw.width),
    height: parsePercent(raw.height),
  };

  if (
    values.x === null ||
    values.y === null ||
    values.width === null ||
    values.height === null
  ) {
    throw new ValidationError(
      "creation.regionIncomplete",
      `Component "${componentName}" needs a complete area (X, Y, width and height in %).`,
      { name: componentName },
    );
  }

  if (
    values.x < 0 ||
    values.y < 0 ||
    values.width <= 0 ||
    values.height <= 0 ||
    values.x + values.width > 100 ||
    values.y + values.height > 100
  ) {
    throw new ValidationError(
      "creation.regionOutside",
      `Component "${componentName}" area must stay inside the image (0–100%).`,
      { name: componentName },
    );
  }

  return {
    x: values.x / 100,
    y: values.y / 100,
    width: values.width / 100,
    height: values.height / 100,
  };
}

function parsePercent(value: string): number | null {
  if (value === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
