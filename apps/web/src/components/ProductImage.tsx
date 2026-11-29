import { useState } from "react";
import styles from "./ProductImage.module.css";

/** A product photo that falls back to a neutral placeholder if the image can't be loaded. */
export function ProductImage({
  src,
  alt,
  className,
  lazy = false,
}: {
  src: string;
  alt: string;
  className?: string;
  lazy?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (failedSrc === src) {
    return (
      <div role="img" aria-label={`${alt} (image unavailable)`} className={styles.placeholder}>
        <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" className={styles.icon}>
          <rect x="6" y="10" width="36" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="17" cy="20" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M8 34l11-10 8 7 5-4 8 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={lazy ? "lazy" : undefined}
      className={className}
      onError={() => setFailedSrc(src)}
    />
  );
}
