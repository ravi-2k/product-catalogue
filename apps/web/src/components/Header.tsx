import { Link } from "react-router";
import { CategoryNav } from "./CategoryNav";
import styles from "./Header.module.css";
import { SearchForm } from "./SearchForm";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand} aria-label="Catalogue home">
          Catalogue
        </Link>
        <div className={styles.nav}>
          <CategoryNav />
        </div>
        <div className={styles.search}>
          <SearchForm />
        </div>
      </div>
    </header>
  );
}
