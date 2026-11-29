import { Link } from "react-router";
import { CategoryNav } from "./CategoryNav";
import { SearchForm } from "./SearchForm";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand} aria-label="Catalogue home">
          Catalogue
        </Link>
        <CategoryNav />
        <SearchForm />
      </div>
    </header>
  );
}
