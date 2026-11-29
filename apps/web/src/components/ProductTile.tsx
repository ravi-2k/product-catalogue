import type { Product } from "@catalogue/shared";
import { Link } from "react-router";
import { formatPrice } from "../lib/format";
import { ProductImage } from "./ProductImage";
import styles from "./ProductTile.module.css";

/**
 * A framed product card. Every image sits in an identical stage, the title has a fixed two-line slot and the
 * price is pinned to the bottom, so cards line up across a row whatever the product photo looks like.
 * The `hero` variant is the large card at the start of the home page's featured layout.
 */
export function ProductTile({
  product,
  variant = "default",
  showCategory = true,
}: {
  product: Product;
  variant?: "default" | "hero";
  /** Off on a category page, where every card would repeat the page's own category. */
  showCategory?: boolean;
}) {
  return (
    <li className={variant === "hero" ? `${styles.tile} ${styles.hero}` : styles.tile}>
      <Link to={`/product/${encodeURIComponent(product.id)}`} className={styles.link}>
        <div className={styles.stage}>
          <ProductImage src={product.imageUrl} alt={product.title} lazy className={styles.image} />
        </div>
        <div className={styles.body}>
          {showCategory && <span className={styles.category}>{product.category.name}</span>}
          <span className={styles.title}>{product.title}</span>
          <span className={styles.price}>{formatPrice(product.price)}</span>
        </div>
      </Link>
    </li>
  );
}
