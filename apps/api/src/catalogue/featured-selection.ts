import { z } from "zod";

const productIds = z.array(z.string().min(1, "product ids must be non-empty strings"));

const featuredSelectionSchema = z.object({
  home: productIds.length(5, "the home page must feature exactly 5 products"),
  categories: z.record(z.string(), productIds).default({}),
});

/** The store owner's hand-picked "top rated" products: 5 for the home page, plus a list per category slug. */
export type FeaturedSelection = z.infer<typeof featuredSelectionSchema>;

/**
 * Validates raw featured-selection config (e.g. parsed JSON). Throws a readable error listing every problem,
 * so a typo stops the API at startup rather than producing an odd storefront.
 * Ids that are well-formed but unknown to the product source are NOT rejected here: they are skipped at
 * request time, because the catalogue can change after the API starts.
 */
export function parseFeaturedSelection(raw: unknown): FeaturedSelection {
  const result = featuredSelectionSchema.safeParse(raw);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`).join("\n");
    throw new Error(`Invalid featured selection:\n${problems}`);
  }
  return result.data;
}
