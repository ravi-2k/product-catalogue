import type { EnquiryInput, Product } from "@catalogue/shared";

/** The sales-inbox email for an enquiry, in plain text and HTML. All customer-typed text is HTML-escaped. */
export function composeEnquiryEmail(enquiry: EnquiryInput, product: Product) {
  const price = new Intl.NumberFormat("en-US", { style: "currency", currency: product.price.currency }).format(
    product.price.amount,
  );
  const rows: [string, string][] = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Phone", enquiry.phone ?? "(not given)"],
    ["Message", enquiry.message ?? "(no message)"],
  ];
  const productRows: [string, string][] = [
    ["Product", product.title],
    ["Product ID", product.id],
    ["Price", price],
  ];

  const text = [
    "A customer has sent an enquiry.",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    ...productRows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Reply to this email to respond to the customer directly.",
  ].join("\n");

  const table = (r: [string, string][]) =>
    `<table>${r
      .map(([k, v]) => `<tr><th align="left">${escapeHtml(k)}</th><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
      .join("")}</table>`;
  const html = `<p>A customer has sent an enquiry.</p>${table(rows)}<h3>Product</h3>${table(productRows)}<p>Reply to this email to respond to the customer directly.</p>`;

  return { subject: `New enquiry: ${product.title}`, text, html };
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
