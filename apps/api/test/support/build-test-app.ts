import { createApp, type AppDeps } from "../../src/app";
import type { Logger } from "../../src/logger";
import { createFakeProductSource, defaultFeaturedSelection } from "./catalogue-fakes";
import { createRecordingEmailSender } from "./email-fakes";

/** A logger that records instead of printing, so tests stay quiet and can assert on warnings. */
export function createRecordingLogger() {
  const entries: { level: "info" | "warn" | "error"; message: string; meta?: unknown }[] = [];
  const logger: Logger = {
    info: (message, meta) => entries.push({ level: "info", message, meta }),
    warn: (message, meta) => entries.push({ level: "warn", message, meta }),
    error: (message, meta) => entries.push({ level: "error", message, meta }),
  };
  return { logger, entries };
}

export const testEnquirySettings = {
  salesInbox: "sales@store.test",
  fromAddress: "Catalogue <no-reply@store.test>",
  rateLimitWindowMs: 15 * 60 * 1000,
  rateLimitMax: 5,
};

/** Build the real app through its public factory, with test doubles for external systems only. */
export function buildTestApp(overrides: Partial<AppDeps> = {}) {
  return createApp({
    logger: createRecordingLogger().logger,
    productSource: createFakeProductSource().source,
    featuredSelection: defaultFeaturedSelection,
    emailSender: createRecordingEmailSender().sender,
    enquiries: testEnquirySettings,
    ...overrides,
  });
}
