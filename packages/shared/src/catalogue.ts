import { z } from "zod";

/** A group of products. `slug` is URL-safe and stable; `name` is for display. */
export const categorySchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
});
export type Category = z.infer<typeof categorySchema>;

/** A price in decimal currency units (e.g. 109.95) with an ISO 4217 currency code. */
export const priceSchema = z.object({
  amount: z.number().nonnegative(),
  currency: z.string().length(3),
});
export type Price = z.infer<typeof priceSchema>;

/**
 * A product in OUR domain shape, independent of whichever data source supplies it.
 * `id` is a string so that non-numeric ids from a future source (SKUs, UUIDs) fit without a migration.
 */
export const productSchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  description: z.string(),
  price: priceSchema,
  imageUrl: z.string(),
  category: categorySchema,
});
export type Product = z.infer<typeof productSchema>;

/** A category's page: the owner's top rated picks first, then every other product in the category. */
export const categoryPageSchema = z.object({
  category: categorySchema,
  topRated: z.array(productSchema),
  others: z.array(productSchema),
});
export type CategoryPage = z.infer<typeof categoryPageSchema>;
