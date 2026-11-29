import type { Product } from "@catalogue/shared";
import styles from "./FeaturedGrid.module.css";
import { ProductTile } from "./ProductTile";

/**
 * The home page's "bento" layout for the owner's featured picks: the first pick large, the rest beside it.
 * Designed for the 5 featured products, but any count still lays out cleanly.
 */
export function FeaturedGrid({ products }: { products: Product[] }) {
  return (
    <ul className={styles.bento}>
      {products.map((p, i) => (
        <ProductTile key={p.id} product={p} variant={i === 0 ? "hero" : "default"} />
      ))}
    </ul>
  );
}
