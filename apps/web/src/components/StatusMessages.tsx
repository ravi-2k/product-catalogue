import type { ApiError } from "../api/client";
import styles from "./StatusMessages.module.css";

/** A spinner while data loads. The label is announced to screen readers rather than shown. */
export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className={styles.loading}>
      <span className={styles.spinner} aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: ApiError; onRetry?: () => void }) {
  return (
    <div role="alert" className={styles.error}>
      <p className={styles.errorMessage}>{error.message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.retry}>
          Try again
        </button>
      )}
    </div>
  );
}
