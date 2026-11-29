import type { ApiError } from "../api/client";
import styles from "./StatusMessages.module.css";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <p role="status" className={styles.loading}>
      {label}
    </p>
  );
}

export function ErrorState({ error, onRetry }: { error: ApiError; onRetry?: () => void }) {
  return (
    <div role="alert" className={styles.error}>
      <p>{error.message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.retry}>
          Try again
        </button>
      )}
    </div>
  );
}
