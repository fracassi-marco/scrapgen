import type { FormState } from "@/app/form-state";
import { DomainError } from "@/domain/shared/errors";
import type { Logger } from "@/domain/shared/ports";

export function toFormError(
  error: unknown,
  logger: Logger,
  context: Readonly<Record<string, unknown>>,
  fallback: string,
): FormState {
  if (error instanceof DomainError) {
    return { error: error.message };
  }

  logger.error({ ...context, error }, "form action failed");
  return { error: fallback };
}
