import type { Product } from "@catalogue/shared";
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
  /** Resolve configured ids to products, in configured order. A stale id is skipped and logged, never fatal. */
  function resolveFeatured(ids: string[], products: Product[], list: string): Product[] {
    const byId = new Map(products.map((p) => [p.id, p]));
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

    /** Resolves to `undefined` when no product has this id. */
    getProduct(id: string): Promise<Product | undefined> {
      return productSource.getProduct(id);
    },
  };
}

export type CatalogueService = ReturnType<typeof createCatalogueService>;
