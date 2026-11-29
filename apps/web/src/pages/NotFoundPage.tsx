import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section>
      <h1>Page not found</h1>
      <p>We couldn&apos;t find the page you were looking for.</p>
      <Link to="/">Back to the home page</Link>
    </section>
  );
}
