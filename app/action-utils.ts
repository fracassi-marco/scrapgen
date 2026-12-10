import type { FormState } from "@/app/form-state";
import { DomainError } from "@/domain/shared/errors";
import type { Logger } from "@/domain/shared/ports";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import type { MessageKey } from "@/infrastructure/i18n/messages/index.ts";
import { translateDomainError } from "@/infrastructure/i18n/translator.ts";

export async function toFormError(
  error: unknown,
  logger: Logger,
  context: Readonly<Record<string, unknown>>,
  fallbackKey: MessageKey,
): Promise<FormState> {
  const t = await getTranslator();

  if (error instanceof DomainError) {
    return { error: translateDomainError(t, error) };
  }

  logger.error({ ...context, error }, "form action failed");
  return { error: t(fallbackKey) };
}
