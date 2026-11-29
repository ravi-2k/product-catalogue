import { api } from "../api/client";
import { FeaturedGrid } from "../components/FeaturedGrid";
import { ErrorState, LoadingState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";
import styles from "./HomePage.module.css";

export function HomePage() {
  const featured = useApi((signal) => api.getFeatured(signal), "featured");

  return (
    <section aria-labelledby="featured-heading">
      <div className={styles.intro}>
        <h1 id="featured-heading">Featured products</h1>
        <p className={styles.lede}>Our pick of the catalogue right now.</p>
      </div>
      {featured.status === "loading" && <LoadingState label="Loading featured products…" />}
      {featured.status === "error" && <ErrorState error={featured.error} onRetry={featured.retry} />}
      {featured.status === "success" && <FeaturedGrid products={featured.data} />}
    </section>
  );
}
