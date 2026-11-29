import type { Product } from "@catalogue/shared";

export const categories = {
  mens: { slug: "mens-clothing", name: "Men's clothing" },
  jewelery: { slug: "jewelery", name: "Jewelery" },
  electronics: { slug: "electronics", name: "Electronics" },
};

function product(id: string, title: string, amount: number, category: Product["category"]): Product {
  return {
    id,
    title,
    description: `${title}: full description.`,
    price: { amount, currency: "USD" },
    imageUrl: `https://images.example.test/${id}.png`,
    category,
  };
}

export const products = {
  backpack: product("1", "Fjallraven Backpack", 109.95, categories.mens),
  tShirt: product("2", "Slim Fit T-Shirt", 22.3, categories.mens),
  ring: product("5", "Gold Dragon Ring", 695, categories.jewelery),
  bracelet: product("6", "Silver Bracelet", 168, categories.jewelery),
  earrings: product("7", "Pearl Earrings", 9.99, categories.jewelery),
  hardDrive: product("9", "WD 2TB Hard Drive", 64, categories.electronics),
  monitor: product("10", "Samsung 49-Inch Monitor", 999.99, categories.electronics),
};

export const featuredProducts = [products.hardDrive, products.backpack, products.ring, products.monitor, products.tShirt];

export const allProducts = Object.values(products);

/** A category page as the API would build it from the fixtures (no top-rated picks). */
export function categoryPageFor(slug: string) {
  const inCategory = allProducts.filter((p) => p.category.slug === slug);
  const category = inCategory[0]?.category;
  return category ? { category, topRated: [], others: inCategory } : undefined;
}
