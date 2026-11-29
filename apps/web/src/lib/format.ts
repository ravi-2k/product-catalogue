import type { Price } from "@catalogue/shared";

/** Formats a price in the product's own currency, using the viewer's locale conventions. */
export function formatPrice({ amount, currency }: Price): string {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
}
