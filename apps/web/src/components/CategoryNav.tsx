import { NavLink } from "react-router";
import { api } from "../api/client";
import { useApi } from "../hooks/useApi";
import styles from "./CategoryNav.module.css";

/**
 * Category links, loaded from the API so a new data source's categories appear without code changes.
 * If the list can't be loaded the header simply shows no links; the page itself still works.
 */
export function CategoryNav() {
  const categories = useApi((signal) => api.getCategories(signal), "categories");
  if (categories.status !== "success") return null;

  return (
    <nav aria-label="Categories">
      <ul className={styles.list}>
        {categories.data.map((c) => (
          <li key={c.slug}>
            <NavLink to={`/category/${c.slug}`} className={({ isActive }) => (isActive ? styles.active : styles.link)}>
              {c.name}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
