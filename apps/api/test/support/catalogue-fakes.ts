import type { Category, Product } from "@catalogue/shared";
import type { ProductSource } from "../../src/catalogue/product-source";

export const categories = {
  mens: { slug: "mens-clothing", name: "Men's clothing" },
  jewelery: { slug: "jewelery", name: "Jewelery" },
  electronics: { slug: "electronics", name: "Electronics" },
} satisfies Record<string, Category>;

let nextId = 1;
export function aProduct(overrides: Partial<Product> = {}): Product {
  const id = String(nextId++);
  return {
    id,
    title: `Product ${id}`,
    description: `Description of product ${id}`,
    price: { amount: 10, currency: "USD" },
    imageUrl: `https://images.example.test/${id}.png`,
    category: categories.mens,
    ...overrides,
  };
}

/** A small, fixed catalogue used across API tests. */
export const catalogue = {
  backpack: aProduct({ id: "1", title: "Fjallraven Backpack", category: categories.mens }),
  tShirt: aProduct({ id: "2", title: "Slim Fit T-Shirt", category: categories.mens }),
  jacket: aProduct({ id: "3", title: "Cotton Jacket", category: categories.mens }),
  ring: aProduct({ id: "5", title: "Gold Dragon Ring", category: categories.jewelery }),
  bracelet: aProduct({ id: "6", title: "Silver Bracelet", category: categories.jewelery }),
  hardDrive: aProduct({ id: "9", title: "WD 2TB Hard Drive", category: categories.electronics }),
  monitor: aProduct({ id: "10", title: "Samsung 49-Inch Monitor", category: categories.electronics }),
};
export const allProducts = Object.values(catalogue);

/**
 * In-memory stand-in for the external product data source. Records how often it is hit so tests can
 * observe caching, and can be told to fail like an unreachable upstream would.
 */
export function createFakeProductSource(products: Product[] = allProducts) {
  let failure: Error | undefined;
  const calls = { listProducts: 0 };
  const source: ProductSource = {
    async listProducts() {
      calls.listProducts++;
      if (failure) throw failure;
      return products;
    },
    async getProduct(id) {
      if (failure) throw failure;
      return products.find((p) => p.id === id);
    },
    async listCategories() {
      if (failure) throw failure;
      return [...new Map(products.map((p) => [p.category.slug, p.category])).values()];
    },
  };
  return {
    source,
    calls,
    failWith(error: Error) {
      failure = error;
    },
  };
}

export const defaultFeaturedSelection = {
  home: ["9", "1", "5", "10", "2"],
  categories: {},
};
