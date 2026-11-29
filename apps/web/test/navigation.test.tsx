import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { categories, products } from "./support/fixtures";
import { renderApp } from "./support/render-app";
import { server } from "./support/server";

describe("moving between pages", () => {
  let scrollTo: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });
  afterEach(() => scrollTo.mockRestore());

  it("starts each new page at the top, instead of where the previous page was scrolled to", async () => {
    server.use(http.get("/api/products/5", () => HttpResponse.json(products.ring)));
    const { user } = renderApp("/");
    scrollTo.mockClear();

    await user.click(await screen.findByRole("link", { name: /Gold Dragon Ring/ }));

    await screen.findByRole("heading", { level: 1, name: "Gold Dragon Ring" });
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0 });
  });
});

describe("page titles", () => {
  it.each([
    ["/", "Featured products – Catalogue"],
    ["/category/jewelery", "Jewelery – Catalogue"],
    ["/search?q=ring", 'Search results for "ring" – Catalogue'],
    ["/product/5", "Gold Dragon Ring – Catalogue"],
    ["/no/such/page", "Page not found – Catalogue"],
  ])("names the browser tab after the page at %s", async (url, title) => {
    server.use(
      http.get("/api/products/5", () => HttpResponse.json(products.ring)),
      http.get("/api/products", () => HttpResponse.json([products.ring])),
      http.get("/api/categories/jewelery", () =>
        HttpResponse.json({ category: categories.jewelery, topRated: [], others: [products.ring] }),
      ),
    );

    renderApp(url);

    await waitFor(() => expect(document.title).toBe(title));
  });
});
