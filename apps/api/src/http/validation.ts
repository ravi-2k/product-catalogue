import type { FieldErrors } from "@catalogue/shared";
import type { z } from "zod";
import { AppError } from "./errors";

/**
 * Validates request input against a schema. On failure throws a VALIDATION_ERROR whose `details` map each
 * field to its messages, which the web app shows next to the matching field.
 */
export function parseOrThrow<S extends z.ZodType>(schema: S, input: unknown, message: string): z.infer<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  const details: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path.length > 0 ? issue.path.join(".") : "_";
    (details[field] ??= []).push(issue.message);
  }
  throw new AppError("VALIDATION_ERROR", message, details);
}
