import { screen } from "@testing-library/react";
import axe from "axe-core";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { categories, products } from "./support/fixtures";
import { renderApp } from "./support/render-app";
import { server } from "./support/server";

/**
 * Automated accessibility check (axe-core) on each page once it has loaded. jsdom has no layout, so
 * colour contrast can't be measured here; the design tokens were checked for WCAG AA contrast separately.
 */
async function expectNoViolations() {
  const results = await axe.run(document.body, { rules: { "color-contrast": { enabled: false } } });
  const summary = results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length} element(s))`);
  expect(summary).toEqual([]);
}

describe("accessibility", () => {
  it("home page", async () => {
    renderApp("/");
    await screen.findByRole("region", { name: "Featured products" });
    await screen.findAllByRole("listitem");
    await expectNoViolations();
  });

  it("category page", async () => {
    server.use(
      http.get("/api/categories/jewelery", () =>
        HttpResponse.json({ category: categories.jewelery, topRated: [products.ring], others: [products.bracelet] }),
      ),
    );
    renderApp("/category/jewelery");
    await screen.findByRole("region", { name: "Top rated" });
    await expectNoViolations();
  });

  it("search results", async () => {
    server.use(http.get("/api/products", () => HttpResponse.json([products.ring])));
    renderApp("/search?q=ring");
    await screen.findByRole("region", { name: 'Results for "ring"' });
    await expectNoViolations();
  });

  it("product page with the enquiry form open and showing errors", async () => {
    server.use(http.get("/api/products/5", () => HttpResponse.json(products.ring)));
    const { user } = renderApp("/product/5");
    await user.click(await screen.findByRole("button", { name: "Enquire" }));
    await user.click(screen.getByRole("button", { name: "Send enquiry" }));
    await screen.findByRole("region", { name: "More in Jewelery" });
    await expectNoViolations();
  });

  it("not-found page", async () => {
    renderApp("/no/such/page");
    await screen.findByRole("heading", { name: "Page not found" });
    await expectNoViolations();
  });
});
