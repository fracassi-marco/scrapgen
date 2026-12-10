import { z } from "zod";

import type { ImageUpload } from "../../domain/shared/ports.ts";
import {
  firstIssueError,
  readImageField,
  readString,
} from "./form-fields.ts";

const scrapSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "scrap.nameRequired")
    .max(120, "scrap.nameTooLong"),
  description: z
    .string()
    .trim()
    .max(600, "form.descriptionTooLong"),
  color: z
    .string()
    .trim()
    .max(80, "scrap.colorTooLong"),
});

export type ScrapForm = Readonly<{
  name: string;
  description: string;
  color: string;
  photo: ImageUpload;
}>;

export async function parseScrapForm(formData: FormData): Promise<ScrapForm> {
  const parsed = scrapSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
    color: readString(formData, "color"),
  });

  if (!parsed.success) {
    throw firstIssueError(parsed);
  }

  const photo = await readImageField(formData, "photo", "scrap");

  return {
    name: parsed.data.name,
    description: parsed.data.description,
    color: parsed.data.color,
    photo,
  };
}
