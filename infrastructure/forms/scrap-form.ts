import { z } from "zod";

import { ValidationError } from "../../domain/shared/errors.ts";
import { isScrapStatus, type ScrapStatus } from "../../domain/scrap/scrap.ts";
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

export type ScrapDetailsForm = Readonly<{
  name: string;
  description: string;
  color: string;
  status: ScrapStatus;
}>;

export type ScrapForm = ScrapDetailsForm &
  Readonly<{
    photo: ImageUpload;
  }>;

export async function parseScrapForm(formData: FormData): Promise<ScrapForm> {
  const details = parseScrapUpdateForm(formData);
  const photo = await readImageField(formData, "photo", "scrap");
  return { ...details, photo };
}

export function parseScrapUpdateForm(formData: FormData): ScrapDetailsForm {
  const parsed = scrapSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
    color: readString(formData, "color"),
  });

  if (!parsed.success) {
    throw firstIssueError(parsed);
  }

  const status = readString(formData, "status") || "available";
  if (!isScrapStatus(status)) {
    throw new ValidationError(
      "scrap.statusInvalid",
      "Scrap status must be available, low, finished or incoming.",
    );
  }

  return {
    name: parsed.data.name,
    description: parsed.data.description,
    color: parsed.data.color,
    status,
  };
}
