import type { Category, Product } from "@catalogue/shared";

/**
 * The port through which the API gets product data. Fake Store is the first adapter; a real
 * catalogue (database, PIM, Shopify, ...) is a new adapter implementing this same interface.
 */
export interface ProductSource {
  listProducts(): Promise<Product[]>;
  /** Resolves to `undefined` when no product has this id. */
  getProduct(id: string): Promise<Product | undefined>;
  listCategories(): Promise<Category[]>;
}

/** Thrown by a product source when the data source is unreachable, too slow, or returns something unusable. */
export class UpstreamUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "UpstreamUnavailableError";
  }
}
