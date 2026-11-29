import styles from "./SkeletonGrid.module.css";

/**
 * Placeholder cards shown while a list of products loads, in the same layout as the real cards,
 * so the page doesn't jump when products arrive. Screen readers hear the label instead.
 */
export function SkeletonGrid({
  label,
  count,
  layout = "grid",
}: {
  label: string;
  count: number;
  layout?: "grid" | "bento";
}) {
  return (
    <div role="status">
      <span className="visually-hidden">{label}</span>
      <ul className={layout === "bento" ? styles.bento : styles.grid} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className={styles.card}>
            <div className={styles.stage} />
            <div className={styles.lineShort} />
            <div className={styles.line} />
            <div className={styles.price} />
          </li>
        ))}
      </ul>
    </div>
  );
}
