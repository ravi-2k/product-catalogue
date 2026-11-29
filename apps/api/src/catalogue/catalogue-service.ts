import type { Category, CategoryPage, Product } from "@catalogue/shared";
import type { Logger } from "../logger";
import type { FeaturedSelection } from "./featured-selection";
import type { ProductSource } from "./product-source";

export interface CatalogueServiceDeps {
  productSource: ProductSource;
  featuredSelection: FeaturedSelection;
  logger: Logger;
}

/**
 * Everything the storefront asks of the catalogue. Route handlers call this and nothing below it,
 * so the data source and the featured selection can change without touching HTTP code.
 */
export function createCatalogueService({ productSource, featuredSelection, logger }: CatalogueServiceDeps) {
  /**
   * Resolve configured ids to products, in configured order. An id missing from `candidates` (stale, or in a
   * different category) is skipped and logged, never fatal.
   */
  function resolveFeatured(ids: string[], candidates: Product[], list: string): Product[] {
    const byId = new Map(candidates.map((p) => [p.id, p]));
    return ids.flatMap((id) => {
      const product = byId.get(id);
      if (!product) {
        logger.warn("Featured product not found in product source", { productId: id, list });
        return [];
      }
      return [product];
    });
  }

  return {
    async getFeatured(): Promise<Product[]> {
      return resolveFeatured(featuredSelection.home, await productSource.listProducts(), "home");
    },

    /**
     * Every product whose title, description or category name contains `term`, ignoring case.
     * Without a term, every product. Plain substring matching is enough for ~20 products; a search engine
     * (e.g. OpenSearch) can replace this behind the same method.
     */
    async search(term?: string): Promise<Product[]> {
      const products = await productSource.listProducts();
      if (!term) return products;
      const needle = term.toLowerCase();
      return products.filter((p) =>
        [p.title, p.description, p.category.name].some((text) => text.toLowerCase().includes(needle)),
      );
    },

    /** Resolves to `undefined` when no product has this id. */
    getProduct(id: string): Promise<Product | undefined> {
      return productSource.getProduct(id);
    },

    listCategories(): Promise<Category[]> {
      return productSource.listCategories();
    },

    /** Resolves to `undefined` for an unknown category slug. */
    async getCategoryPage(slug: string): Promise<CategoryPage | undefined> {
      const category = (await productSource.listCategories()).find((c) => c.slug === slug);
      if (!category) return undefined;

      const inCategory = (await productSource.listProducts()).filter((p) => p.category.slug === slug);
      const topRated = resolveFeatured(featuredSelection.categories[slug] ?? [], inCategory, `category:${slug}`);
      const topRatedIds = new Set(topRated.map((p) => p.id));
      return { category, topRated, others: inCategory.filter((p) => !topRatedIds.has(p.id)) };
    },
  };
}

export type CatalogueService = ReturnType<typeof createCatalogueService>;
