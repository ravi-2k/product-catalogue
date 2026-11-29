import type { Product } from "@catalogue/shared";
import { Link } from "react-router";
import { formatPrice } from "../lib/format";
import styles from "./ProductTile.module.css";

export function ProductTile({ product }: { product: Product }) {
  return (
    <li className={styles.tile}>
      <Link to={`/product/${encodeURIComponent(product.id)}`} className={styles.link}>
        <div className={styles.imageWrap}>
          <img src={product.imageUrl} alt={product.title} loading="lazy" className={styles.image} />
        </div>
        <span className={styles.title}>{product.title}</span>
        <span className={styles.price}>{formatPrice(product.price)}</span>
      </Link>
    </li>
  );
}
