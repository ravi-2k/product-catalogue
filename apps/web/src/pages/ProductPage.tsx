import { useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api/client";
import { EnquiryForm } from "../components/EnquiryForm";
import { NotFound } from "../components/NotFound";
import { ErrorState, LoadingState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";
import { formatPrice } from "../lib/format";
import styles from "./ProductPage.module.css";

export function ProductPage() {
  const { id = "" } = useParams();
  const product = useApi((signal) => api.getProduct(id, signal), `product:${id}`);
  const [enquiring, setEnquiring] = useState(false);

  if (product.status === "loading") return <LoadingState label="Loading product…" />;
  if (product.status === "error") {
    if (product.error.code === "NOT_FOUND") {
      return <NotFound title="Product not found" message="This product doesn't exist or is no longer available." />;
    }
    return <ErrorState error={product.error} onRetry={product.retry} />;
  }

  const p = product.data;
  return (
    <article className={styles.product}>
      <div className={styles.imageWrap}>
        <img src={p.imageUrl} alt={p.title} className={styles.image} />
      </div>
      <div className={styles.info}>
        <Link to={`/category/${p.category.slug}`} className={styles.category}>
          {p.category.name}
        </Link>
        <h1 className={styles.title}>{p.title}</h1>
        <p className={styles.price}>{formatPrice(p.price)}</p>
        <p className={styles.description}>{p.description}</p>
        {enquiring ? (
          <EnquiryForm product={p} />
        ) : (
          <button type="button" className={styles.enquire} onClick={() => setEnquiring(true)}>
            Enquire
          </button>
        )}
      </div>
    </article>
  );
}
