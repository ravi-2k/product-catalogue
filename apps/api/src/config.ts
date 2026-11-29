import { z } from "zod";

/** All runtime configuration, read once at startup. Every setting has a safe local default (see .env.example). */
const configSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  FAKESTORE_BASE_URL: z.url().default("https://fakestoreapi.com"),
  UPSTREAM_TIMEOUT_MS: z.coerce.number().int().positive().default(5000),
  PRODUCT_CACHE_TTL_SECONDS: z.coerce.number().int().min(0).default(300),
  /** Path to the store owner's featured selection. Defaults to the file shipped with the API. */
  FEATURED_SELECTION_PATH: z.string().min(1).optional(),

  /** Email: where enquiries go and how they are sent. Locally SMTP points at Mailpit. */
  SALES_INBOX_EMAIL: z.email().default("sales@catalogue.local"),
  EMAIL_FROM: z.string().min(3).default("Catalogue <no-reply@catalogue.local>"),
  SMTP_HOST: z.string().min(1).default("localhost"),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
  SMTP_SECURE: z.stringbool().default(false),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),

  /** Abuse protection: at most ENQUIRY_RATE_LIMIT_MAX enquiries per visitor per window. */
  ENQUIRY_RATE_LIMIT_WINDOW_MINUTES: z.coerce.number().int().positive().default(15),
  ENQUIRY_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(5),
});

export type Config = z.infer<typeof configSchema>;

/** Validates the environment; throws a readable message listing every invalid setting. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  // Treat empty strings (e.g. `FEATURED_SELECTION_PATH=` in .env) as "not set" so defaults apply.
  const cleaned = Object.fromEntries(Object.entries(env).filter(([, v]) => v !== ""));
  const result = configSchema.safeParse(cleaned);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid configuration:\n${problems}\nSee .env.example for the expected settings.`);
  }
  return result.data;
}
