import { Link } from "react-router";

/** A "this doesn't exist" message with a way back, used for unknown pages, products and categories. */
export function NotFound({ title, message }: { title: string; message: string }) {
  return (
    <section>
      <h1>{title}</h1>
      <p>{message}</p>
      <Link to="/">Back to the home page</Link>
    </section>
  );
}
