import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { categories, products } from "./support/fixtures";
import { renderApp } from "./support/render-app";
import { server } from "./support/server";

const mensPage = {
  category: categories.mens,
  topRated: [products.backpack],
  others: [products.tShirt],
};

describe("category navigation and page", () => {
  it("shows a link to every category in the header", async () => {
    renderApp("/");

    const nav = await screen.findByRole("navigation", { name: "Categories" });
    const links = await within(nav).findAllByRole("link");
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Men's clothing", "/category/mens-clothing"],
      ["Jewelery", "/category/jewelery"],
      ["Electronics", "/category/electronics"],
    ]);
  });

  it("opens a category from the header: top rated products first, then the rest of the category", async () => {
    server.use(http.get("/api/categories/mens-clothing", () => HttpResponse.json(mensPage)));
    const { user } = renderApp("/");

    const nav = await screen.findByRole("navigation", { name: "Categories" });
    await user.click(await within(nav).findByRole("link", { name: "Men's clothing" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Men's clothing" })).toBeInTheDocument();
    const topRated = screen.getByRole("region", { name: "Top rated" });
    expect(within(topRated).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      expect.stringContaining("Fjallraven Backpack"),
    ]);
    const more = screen.getByRole("region", { name: "More in Men's clothing" });
    expect(within(more).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      expect.stringContaining("Slim Fit T-Shirt"),
    ]);
    expect(within(nav).getByRole("link", { name: "Men's clothing" })).toHaveAttribute("aria-current", "page");
  });

  it("leaves out the top rated section when the owner has featured nothing in the category", async () => {
    server.use(
      http.get("/api/categories/mens-clothing", () =>
        HttpResponse.json({ ...mensPage, topRated: [], others: [products.backpack, products.tShirt] }),
      ),
    );

    renderApp("/category/mens-clothing");

    const more = await screen.findByRole("region", { name: "More in Men's clothing" });
    expect(within(more).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByRole("region", { name: "Top rated" })).not.toBeInTheDocument();
  });

  it("tells the customer when the category does not exist", async () => {
    server.use(
      http.get("/api/categories/garden", () =>
        HttpResponse.json({ error: { code: "NOT_FOUND", message: "Category not found" } }, { status: 404 }),
      ),
    );

    renderApp("/category/garden");

    expect(await screen.findByRole("heading", { name: "Category not found" })).toBeInTheDocument();
  });
});
