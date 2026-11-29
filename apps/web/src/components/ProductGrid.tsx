import type { Product } from "@catalogue/shared";
import styles from "./ProductGrid.module.css";
import { ProductTile } from "./ProductTile";

export function ProductGrid({ products, showCategory = true }: { products: Product[]; showCategory?: boolean }) {
  return (
    <ul className={styles.grid}>
      {products.map((p) => (
        <ProductTile key={p.id} product={p} showCategory={showCategory} />
      ))}
    </ul>
  );
}
