import { api } from "../api/client";
import { FeaturedGrid } from "../components/FeaturedGrid";
import { SkeletonGrid } from "../components/SkeletonGrid";
import { ErrorState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import styles from "./HomePage.module.css";

export function HomePage() {
  const featured = useApi((signal) => api.getFeatured(signal), "featured");
  useDocumentTitle("Featured products");

  return (
    <section aria-labelledby="featured-heading">
      <div className={styles.intro}>
        <h1 id="featured-heading">Featured products</h1>
        <p className={styles.lede}>Our pick of the catalogue right now.</p>
      </div>
      {featured.status === "loading" && <SkeletonGrid label="Loading featured products…" count={5} layout="bento" />}
      {featured.status === "error" && <ErrorState error={featured.error} onRetry={featured.retry} />}
      {featured.status === "success" && <FeaturedGrid products={featured.data} />}
    </section>
  );
}
