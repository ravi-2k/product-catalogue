import { searchTermSchema } from "@catalogue/shared";
import { useEffect, useId, useRef, useState, type FocusEvent, type FormEvent } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import styles from "./SearchForm.module.css";

/**
 * Header search box. Searches on submit (button or Enter), never while typing, and validates with the same
 * schema as the API, so a blank term shows a hint instead of a request.
 */
export function SearchForm() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const currentTerm = pathname === "/search" ? (params.get("q") ?? "") : "";

  const [value, setValue] = useState(currentTerm);
  const [hint, setHint] = useState<string>();
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the box in sync when the URL changes (back/forward, or leaving the results page).
  useEffect(() => {
    setValue(currentTerm);
    setHint(undefined);
  }, [currentTerm]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = searchTermSchema.safeParse(value);
    if (!parsed.success) {
      setHint(parsed.error.issues[0]?.message);
      // Put the cursor where the problem is (also keeps focus inside the form, so clicking away clears the hint).
      inputRef.current?.focus();
      return;
    }
    setHint(undefined);
    navigate(`/search?q=${encodeURIComponent(parsed.data)}`);
  }

  /** The hint is only useful while the customer is using the search box; clicking away dismisses it. */
  function onBlur(event: FocusEvent<HTMLFormElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setHint(undefined);
  }

  return (
    <form role="search" onSubmit={onSubmit} onBlur={onBlur} className={styles.form} noValidate>
      <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" strokeWidth="1.75" />
        <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      <input
        ref={inputRef}
        type="search"
        aria-label="Search products"
        placeholder="Search products"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setHint(undefined);
        }}
        aria-invalid={hint ? true : undefined}
        aria-describedby={hint ? hintId : undefined}
        className={styles.input}
      />
      <button type="submit" className={styles.button}>
        Search
      </button>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
    </form>
  );
}
