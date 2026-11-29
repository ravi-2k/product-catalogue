export interface Logger {
  info(message: string, meta?: unknown): void;
  warn(message: string, meta?: unknown): void;
  error(message: string, meta?: unknown): void;
}

/** Structured JSON lines on stdout/stderr: readable locally and ingestible by CloudWatch. */
export function createConsoleLogger(): Logger {
  const write = (level: string, message: string, meta?: unknown) => {
    const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...(meta ? { meta } : {}) });
    if (level === "error") console.error(line);
    else console.log(line);
  };
  return {
    info: (m, meta) => write("info", m, meta),
    warn: (m, meta) => write("warn", m, meta),
    error: (m, meta) => write("error", m, meta),
  };
}
