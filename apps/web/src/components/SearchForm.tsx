import { searchTermSchema } from "@catalogue/shared";
import { useEffect, useId, useState, type FormEvent } from "react";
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
      return;
    }
    setHint(undefined);
    navigate(`/search?q=${encodeURIComponent(parsed.data)}`);
  }

  return (
    <form role="search" onSubmit={onSubmit} className={styles.form} noValidate>
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search products"
        value={value}
        onChange={(e) => setValue(e.target.value)}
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
