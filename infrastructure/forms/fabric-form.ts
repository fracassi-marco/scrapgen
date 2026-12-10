import { z } from "zod";

import { ValidationError } from "../../domain/shared/errors.ts";
import type { ImageUpload } from "../../domain/shared/ports.ts";
import {
  firstIssue,
  readImageField,
  readString,
} from "./form-fields.ts";

const fabricSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Fabric name is required.")
    .max(120, "Fabric name must be 120 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(600, "Description must be 600 characters or fewer."),
  color: z
    .string()
    .trim()
    .max(80, "Color must be 80 characters or fewer."),
});

export type FabricForm = Readonly<{
  name: string;
  description: string;
  color: string;
  photo: ImageUpload;
}>;

export async function parseFabricForm(formData: FormData): Promise<FabricForm> {
  const parsed = fabricSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
    color: readString(formData, "color"),
  });

  if (!parsed.success) {
    throw new ValidationError(firstIssue(parsed));
  }

  const photo = await readImageField(formData, "photo", "fabric");

  return {
    name: parsed.data.name,
    description: parsed.data.description,
    color: parsed.data.color,
    photo,
  };
}
