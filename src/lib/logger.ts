// ─────────────────────────────────────────
// Structured logger
// Wraps console with level filtering and structured output
// ─────────────────────────────────────────

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: string;
  data?: unknown;
  timestamp: string;
}

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const MIN_LEVEL: LogLevel =
  process.env.NODE_ENV === "production" ? "info" : "debug";

function shouldLog(level: LogLevel): boolean {
  return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[MIN_LEVEL];
}

function formatEntry(entry: LogEntry): string {
  const parts = [`[${entry.timestamp}]`, `[${entry.level.toUpperCase()}]`];
  if (entry.context) parts.push(`[${entry.context}]`);
  parts.push(entry.message);
  return parts.join(" ");
}

function log(level: LogLevel, message: string, context?: string, data?: unknown) {
  if (!shouldLog(level)) return;

  const entry: LogEntry = {
    level,
    message,
    context,
    data,
    timestamp: new Date().toISOString(),
  };

  const formatted = formatEntry(entry);

  if (process.env.NODE_ENV === "production") {
    // In production output JSON for log aggregators
    const output = JSON.stringify({ ...entry, formatted: undefined });
    if (level === "error") console.error(output);
    else if (level === "warn") console.warn(output);
    else console.log(output);
  } else {
    // In development use readable format
    if (level === "error") console.error(formatted, data ?? "");
    else if (level === "warn") console.warn(formatted, data ?? "");
    else if (level === "debug") console.debug(formatted, data ?? "");
    else console.log(formatted, data ?? "");
  }
}

export const logger = {
  debug: (message: string, context?: string | unknown, data?: unknown) =>
    log("debug", message, typeof context === "string" ? context : undefined, typeof context === "string" ? data : context),
  info: (message: string, context?: string | unknown, data?: unknown) =>
    log("info", message, typeof context === "string" ? context : undefined, typeof context === "string" ? data : context),
  warn: (message: string, context?: string | unknown, data?: unknown) =>
    log("warn", message, typeof context === "string" ? context : undefined, typeof context === "string" ? data : context),
  error: (message: string, context?: string | unknown, data?: unknown) =>
    log("error", message, typeof context === "string" ? context : undefined, typeof context === "string" ? data : context),
};
