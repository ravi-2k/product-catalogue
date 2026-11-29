import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createApp } from "./app";
import { loadConfig } from "./config";
import { createSmtpEmailSender } from "./email/smtp-email-sender";
import { createConsoleLogger } from "./logger";
import { createFakeStoreProductSource } from "./sources/fake-store-product-source";

/** Composition root: the only place that reads the environment and files, and wires real adapters. */
const logger = createConsoleLogger();

function start() {
  const config = loadConfig();

  // Works both from src/ (dev) and the bundled dist/ (prod): both sit next to apps/api/config/.
  const featuredPath =
    config.FEATURED_SELECTION_PATH ?? fileURLToPath(new URL("../config/featured.json", import.meta.url));
  const featuredSelection = readJsonFile(featuredPath, "featured selection");

  const app = createApp({
    logger,
    productSource: createFakeStoreProductSource({
      baseUrl: config.FAKESTORE_BASE_URL,
      timeoutMs: config.UPSTREAM_TIMEOUT_MS,
    }),
    featuredSelection,
    productCacheTtlMs: config.PRODUCT_CACHE_TTL_SECONDS * 1000,
    emailSender: createSmtpEmailSender({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_SECURE,
      user: config.SMTP_USER,
      password: config.SMTP_PASSWORD,
    }),
    enquiries: {
      salesInbox: config.SALES_INBOX_EMAIL,
      fromAddress: config.EMAIL_FROM,
      rateLimitWindowMs: config.ENQUIRY_RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
      rateLimitMax: config.ENQUIRY_RATE_LIMIT_MAX,
    },
  });

  const server = app.listen(config.PORT, () => {
    logger.info(`API listening on port ${config.PORT}`, { featuredSelection: featuredPath });
  });
  const shutdown = () => server.close(() => process.exit(0));
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

function readJsonFile(path: string, what: string): unknown {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    throw new Error(`Could not read the ${what} file at ${path}. Check FEATURED_SELECTION_PATH.`);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`The ${what} file at ${path} is not valid JSON.`);
  }
}

try {
  start();
} catch (err) {
  // Bad config or a malformed featured selection: fail fast with a readable message.
  logger.error((err as Error).message);
  process.exit(1);
}
