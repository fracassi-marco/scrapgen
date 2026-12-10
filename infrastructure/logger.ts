import pino from "pino";

import type { Logger } from "../domain/shared/ports.ts";
import { readEnv } from "./env.ts";

export function createLogger(): Logger {
  const instance = pino({
    level: readEnv().logLevel,
    base: { service: "scrapgen" },
    timestamp: pino.stdTimeFunctions.isoTime,
  });

  return {
    debug: (context, message) => instance.debug(context, message),
    info: (context, message) => instance.info(context, message),
    warn: (context, message) => instance.warn(context, message),
    error: (context, message) => instance.error(context, message),
  };
}
