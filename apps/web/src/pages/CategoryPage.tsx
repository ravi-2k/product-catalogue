import { useParams } from "react-router";
import { api } from "../api/client";
import { NotFound } from "../components/NotFound";
import { ProductGrid } from "../components/ProductGrid";
import { ErrorState, LoadingState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";
import styles from "./CategoryPage.module.css";

export function CategoryPage() {
  const { slug = "" } = useParams();
  const page = useApi((signal) => api.getCategoryPage(slug, signal), `category:${slug}`);

  if (page.status === "loading") return <LoadingState label="Loading category…" />;
  if (page.status === "error") {
    if (page.error.code === "NOT_FOUND") {
      return <NotFound title="Category not found" message="This category doesn't exist. Try one from the menu above." />;
    }
    return <ErrorState error={page.error} onRetry={page.retry} />;
  }

  const { category, topRated, others } = page.data;
  return (
    <>
      <h1 className={styles.title}>{category.name}</h1>
      {topRated.length > 0 && (
        <section aria-labelledby="top-rated-heading" className={styles.section}>
          <h2 id="top-rated-heading" className={styles.sectionTitle}>
            Top rated
          </h2>
          <ProductGrid products={topRated} showCategory={false} />
        </section>
      )}
      {others.length > 0 && (
        <section aria-labelledby="more-heading" className={styles.section}>
          <h2 id="more-heading" className={styles.sectionTitle}>
            More in {category.name}
          </h2>
          <ProductGrid products={others} showCategory={false} />
        </section>
      )}
    </>
  );
}
