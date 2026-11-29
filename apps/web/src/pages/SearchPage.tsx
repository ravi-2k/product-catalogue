import { searchTermSchema } from "@catalogue/shared";
import { useSearchParams } from "react-router";
import { api } from "../api/client";
import { ProductGrid } from "../components/ProductGrid";
import { ErrorState, LoadingState } from "../components/StatusMessages";
import { useApi } from "../hooks/useApi";

export function SearchPage() {
  const [params] = useSearchParams();
  const term = searchTermSchema.safeParse(params.get("q") ?? "");

  if (!term.success) {
    return (
      <section>
        <h1>Search</h1>
        <p>Enter a search term above to find products.</p>
      </section>
    );
  }
  return <SearchResults term={term.data} />;
}

function SearchResults({ term }: { term: string }) {
  const results = useApi((signal) => api.search(term, signal), `search:${term}`);

  return (
    <section aria-labelledby="results-heading">
      <h1 id="results-heading">{`Results for "${term}"`}</h1>
      {results.status === "loading" && <LoadingState label="Searching…" />}
      {results.status === "error" && <ErrorState error={results.error} onRetry={results.retry} />}
      {results.status === "success" &&
        (results.data.length > 0 ? (
          <ProductGrid products={results.data} />
        ) : (
          <p>{`No products match "${term}". Try a different word.`}</p>
        ))}
    </section>
  );
}
