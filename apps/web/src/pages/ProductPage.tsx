import { useState } from "react";
import { Link, useParams } from "react-router";
import { api } from "../api/client";
import { EnquiryForm } from "../components/EnquiryForm";
import { NotFound } from "../components/NotFound";
import { ProductImage } from "../components/ProductImage";
import { RelatedProducts } from "../components/RelatedProducts";
import { ErrorState, LoadingState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatPrice } from "../lib/format";
import styles from "./ProductPage.module.css";

export function ProductPage() {
  const { id = "" } = useParams();
  const product = useApi((signal) => api.getProduct(id, signal), `product:${id}`);
  const [enquiring, setEnquiring] = useState(false);
  useDocumentTitle(product.status === "success" ? product.data.title : undefined);

  if (product.status === "loading") return <LoadingState label="Loading product…" />;
  if (product.status === "error") {
    if (product.error.code === "NOT_FOUND") {
      return <NotFound title="Product not found" message="This product doesn't exist or is no longer available." />;
    }
    return <ErrorState error={product.error} onRetry={product.retry} />;
  }

  const p = product.data;
  return (
    <>
      <article className={styles.product}>
        <div className={styles.gallery}>
          <div className={styles.stage}>
            <ProductImage src={p.imageUrl} alt={p.title} className={styles.image} />
          </div>
        </div>

        <div className={styles.info}>
          <nav aria-label="Breadcrumb">
            <ol className={styles.breadcrumb}>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to={`/category/${p.category.slug}`}>{p.category.name}</Link>
              </li>
            </ol>
          </nav>

          <h1 className={styles.title}>{p.title}</h1>
          <p className={styles.price}>{formatPrice(p.price)}</p>
          <p className={styles.description}>{p.description}</p>

          <section className={styles.enquiry} aria-labelledby="enquiry-heading">
            <h2 id="enquiry-heading" className={styles.enquiryTitle}>
              Interested in this product?
            </h2>
            {enquiring ? (
              <EnquiryForm product={p} />
            ) : (
              <>
                <p className={styles.enquiryText}>
                  Send us your details and our sales team will get back to you about it.
                </p>
                <button type="button" className={styles.enquire} onClick={() => setEnquiring(true)}>
                  Enquire
                </button>
              </>
            )}
          </section>
        </div>
      </article>
      <RelatedProducts product={p} />
    </>
  );
}
