import { searchTermSchema } from "@catalogue/shared";
import { useSearchParams } from "react-router";
import { api } from "../api/client";
import { ProductGrid } from "../components/ProductGrid";
import { SkeletonGrid } from "../components/SkeletonGrid";
import { ErrorState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import styles from "./SearchPage.module.css";

export function SearchPage() {
  const [params] = useSearchParams();
  const term = searchTermSchema.safeParse(params.get("q") ?? "");
  useDocumentTitle(term.success ? `Search results for "${term.data}"` : "Search");

  if (!term.success) {
    return (
      <section>
        <h1 className={styles.title}>Search</h1>
        <p className={styles.empty}>Enter a search term above to find products.</p>
      </section>
    );
  }
  return <SearchResults term={term.data} />;
}

function SearchResults({ term }: { term: string }) {
  const results = useApi((signal) => api.search(term, signal), `search:${term}`);

  return (
    <section aria-labelledby="results-heading">
      <h1 id="results-heading" className={styles.title}>{`Results for "${term}"`}</h1>
      {results.status === "loading" && <SkeletonGrid label="Searching…" count={8} />}
      {results.status === "error" && <ErrorState error={results.error} onRetry={results.retry} />}
      {results.status === "success" &&
        (results.data.length > 0 ? (
          <>
            <p className={styles.count}>
              {results.data.length === 1 ? "1 product" : `${results.data.length} products`}
            </p>
            <ProductGrid products={results.data} />
          </>
        ) : (
          <p className={styles.empty}>{`No products match "${term}". Try a different word.`}</p>
        ))}
    </section>
  );
}
