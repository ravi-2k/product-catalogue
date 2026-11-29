import { Link } from "react-router";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import styles from "./NotFound.module.css";

/** A "this doesn't exist" message with a way back, used for unknown pages, products and categories. */
export function NotFound({ title, message }: { title: string; message: string }) {
  useDocumentTitle(title);
  return (
    <section className={styles.notFound}>
      <h1>{title}</h1>
      <p className={styles.message}>{message}</p>
      <Link to="/" className={styles.back}>
        Back to the home page
      </Link>
    </section>
  );
}
