import { z } from "zod";

import type { CreatePatternComponentCommand } from "../../usecase/create-pattern.ts";
import { ValidationError } from "../../domain/shared/errors.ts";
import type { ImageUpload } from "../../domain/shared/ports.ts";
import {
  firstIssue,
  readImageField,
  readString,
  readStrings,
} from "./form-fields.ts";

const patternSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Pattern name is required.")
    .max(120, "Pattern name must be 120 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(600, "Description must be 600 characters or fewer."),
});

export type PatternForm = Readonly<{
  name: string;
  description: string;
  photo: ImageUpload;
  components: readonly CreatePatternComponentCommand[];
}>;

export async function parsePatternForm(
  formData: FormData,
): Promise<PatternForm> {
  const parsed = patternSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
  });

  if (!parsed.success) {
    throw new ValidationError(firstIssue(parsed));
  }

  const names = readStrings(formData, "componentName");
  const xValues = readStrings(formData, "componentX");
  const yValues = readStrings(formData, "componentY");
  const widthValues = readStrings(formData, "componentWidth");
  const heightValues = readStrings(formData, "componentHeight");

  const components: CreatePatternComponentCommand[] = [];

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
    throw new ValidationError("Add at least one component to the pattern.");
  }

  const photo = await readImageField(formData, "photo", "pattern");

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
      `Component "${componentName}" needs a complete area (X, Y, width and height in %).`,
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
      `Component "${componentName}" area must stay inside the image (0–100%).`,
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
