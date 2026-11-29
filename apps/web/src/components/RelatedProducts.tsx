import type { Product } from "@catalogue/shared";
import { api } from "../api/client";
import { useApi } from "../hooks/useApi";
import { ProductGrid } from "./ProductGrid";
import styles from "./RelatedProducts.module.css";

const MAX_SUGGESTIONS = 4;

/**
 * "More in <category>" under a product, so the customer can keep browsing. It's a nice-to-have: while it
 * loads, or if it fails, nothing is shown rather than an error.
 */
export function RelatedProducts({ product }: { product: Product }) {
  const { slug, name } = product.category;
  const page = useApi((signal) => api.getCategoryPage(slug, signal), `related:${slug}`);
  if (page.status !== "success") return null;

  const suggestions = [...page.data.topRated, ...page.data.others]
    .filter((p) => p.id !== product.id)
    .slice(0, MAX_SUGGESTIONS);
  if (suggestions.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className={styles.related}>
      <h2 id="related-heading" className={styles.title}>
        More in {name}
      </h2>
      <ProductGrid products={suggestions} showCategory={false} />
    </section>
  );
}
