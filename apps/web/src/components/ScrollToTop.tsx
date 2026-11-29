import { useLayoutEffect } from "react";
import { useLocation } from "react-router";

/**
 * Starts every new page at the top. Without this, opening a product from far down a list would land
 * the customer half-way down the product page.
 */
export function ScrollToTop() {
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [pathname, search]);
  return null;
}
