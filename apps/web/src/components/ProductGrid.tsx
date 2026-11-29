import type { Product } from "@catalogue/shared";
import styles from "./ProductGrid.module.css";
import { ProductTile } from "./ProductTile";

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className={styles.grid}>
      {products.map((p) => (
        <ProductTile key={p.id} product={p} />
      ))}
    </ul>
  );
}
