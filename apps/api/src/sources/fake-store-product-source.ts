import type { Category, Product } from "@catalogue/shared";
import { z } from "zod";
import { UpstreamUnavailableError, type ProductSource } from "../catalogue/product-source";

/** Fake Store's product shape: validated at the boundary so a change upstream fails loudly here, not in the UI. */
const fakeStoreProductSchema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
  description: z.string(),
  category: z.string(),
  image: z.string(),
});
type FakeStoreProduct = z.infer<typeof fakeStoreProductSchema>;

export interface FakeStoreOptions {
  baseUrl: string;
  timeoutMs: number;
}

/**
 * Adapter from Fake Store API to our ProductSource port. This is the ONLY module that knows Fake Store's
 * URLs and payloads. Fake Store prices carry no currency; USD is assumed (see DECISIONS.md).
 */
export function createFakeStoreProductSource({ baseUrl, timeoutMs }: FakeStoreOptions): ProductSource {
  async function fetchProducts(): Promise<Product[]> {
    let res: Response;
    try {
      res = await fetch(`${baseUrl}/products`, { signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      if (err instanceof DOMException && err.name === "TimeoutError") {
        throw new UpstreamUnavailableError(`Fake Store did not respond within ${timeoutMs}ms`, { cause: err });
      }
      throw new UpstreamUnavailableError("Fake Store could not be reached", { cause: err });
    }
    if (!res.ok) {
      throw new UpstreamUnavailableError(`Fake Store responded with HTTP ${res.status}`);
    }

    const parsed = z.array(fakeStoreProductSchema).safeParse(await res.json().catch(() => undefined));
    if (!parsed.success) {
      throw new UpstreamUnavailableError("Fake Store returned an unexpected product payload", { cause: parsed.error });
    }
    return parsed.data.map(toProduct);
  }

  return {
    listProducts: fetchProducts,
    async getProduct(id) {
      return (await fetchProducts()).find((p) => p.id === id);
    },
    async listCategories() {
      const products = await fetchProducts();
      return [...new Map(products.map((p) => [p.category.slug, p.category])).values()];
    },
  };
}

function toProduct(p: FakeStoreProduct): Product {
  return {
    id: String(p.id),
    title: p.title,
    description: p.description,
    price: { amount: p.price, currency: "USD" },
    imageUrl: p.image,
    category: toCategory(p.category),
  };
}

/** "men's clothing" → { slug: "mens-clothing", name: "Men's clothing" } */
function toCategory(raw: string): Category {
  const slug = raw
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const name = raw.charAt(0).toUpperCase() + raw.slice(1);
  return { slug, name };
}
