import type { Price } from "@catalogue/shared";

/**
 * The store's market. Prices are shown the way the store's own customers expect them ("$55.99"),
 * whatever language the visitor's browser uses, and match the prices in the sales email (API also uses en-US).
 * Change this when the store sells in another market.
 */
export const STORE_LOCALE = "en-US";

export function formatPrice({ amount, currency }: Price): string {
  return new Intl.NumberFormat(STORE_LOCALE, { style: "currency", currency }).format(amount);
}
