import { api } from "../api/client";
import { ProductGrid } from "../components/ProductGrid";
import { ErrorState, LoadingState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";

export function HomePage() {
  const featured = useApi((signal) => api.getFeatured(signal), "featured");

  return (
    <section aria-labelledby="featured-heading">
      <h1 id="featured-heading">Featured products</h1>
      {featured.status === "loading" && <LoadingState label="Loading featured products…" />}
      {featured.status === "error" && <ErrorState error={featured.error} onRetry={featured.retry} />}
      {featured.status === "success" && <ProductGrid products={featured.data} />}
    </section>
  );
}
