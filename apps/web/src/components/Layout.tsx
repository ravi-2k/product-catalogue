import { Outlet } from "react-router";
import { Header } from "./Header";
import styles from "./Layout.module.css";
import { ScrollToTop } from "./ScrollToTop";

export function Layout() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}
