export interface Logger {
  info(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
  error(message: string, error?: unknown, context?: Record<string, unknown>): void;
}

export function createLogger(requestId?: string): Logger {
  const reqId =
    requestId ||
    (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "sys");

  return {
    info(message: string, context?: Record<string, unknown>) {
      console.log(
        JSON.stringify({
          level: "info",
          time: new Date().toISOString(),
          requestId: reqId,
          message,
          ...context,
        })
      );
    },
    warn(message: string, context?: Record<string, unknown>) {
      console.warn(
        JSON.stringify({
          level: "warn",
          time: new Date().toISOString(),
          requestId: reqId,
          message,
          ...context,
        })
      );
    },
    error(message: string, error?: unknown, context?: Record<string, unknown>) {
      console.error(
        JSON.stringify({
          level: "error",
          time: new Date().toISOString(),
          requestId: reqId,
          message,
          error:
            error instanceof Error
              ? { name: error.name, message: error.message, stack: error.stack }
              : error,
          ...context,
        })
      );
    },
  };
}

export const logger = createLogger();
