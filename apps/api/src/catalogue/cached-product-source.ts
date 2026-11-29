import type { ProductSource } from "./product-source";

/**
 * Wraps any product source with an in-memory, time-based cache. Only successful results are cached, so a
 * transient upstream failure is retried on the next request. Concurrent misses for the same key share one
 * in-flight request.
 *
 * Per-process memory is fine for a single instance; for several instances behind a load balancer, swap in a
 * shared cache (e.g. ElastiCache) behind the same ProductSource interface.
 */
export function createCachedProductSource(source: ProductSource, ttlMs: number): ProductSource {
  const entries = new Map<string, { expiresAt: number; value: Promise<unknown> }>();

  function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    const now = Date.now();
    const hit = entries.get(key);
    if (hit && hit.expiresAt > now) return hit.value as Promise<T>;

    const value = load();
    entries.set(key, { expiresAt: now + ttlMs, value });
    value.catch(() => {
      if (entries.get(key)?.value === value) entries.delete(key);
    });
    return value;
  }

  return {
    listProducts: () => cached("products", () => source.listProducts()),
    getProduct: (id) => cached(`product:${id}`, () => source.getProduct(id)),
    listCategories: () => cached("categories", () => source.listCategories()),
  };
}
