import { z } from "zod";

/** All runtime configuration, read once at startup. Later features add their settings here. */
const configSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
});

export type Config = z.infer<typeof configSchema>;

/** Validates the environment; throws a readable message listing every invalid setting. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const result = configSchema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid configuration:\n${problems}\nSee .env.example for the expected settings.`);
  }
  return result.data;
}
