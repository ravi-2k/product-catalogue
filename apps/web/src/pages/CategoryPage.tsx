import { useParams } from "react-router";
import { api } from "../api/client";
import { NotFound } from "../components/NotFound";
import { ProductGrid } from "../components/ProductGrid";
import { SkeletonGrid } from "../components/SkeletonGrid";
import { ErrorState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import styles from "./CategoryPage.module.css";

export function CategoryPage() {
  const { slug = "" } = useParams();
  const page = useApi((signal) => api.getCategoryPage(slug, signal), `category:${slug}`);
  useDocumentTitle(page.status === "success" ? page.data.category.name : undefined);

  if (page.status === "loading") return <SkeletonGrid label="Loading category…" count={8} />;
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
