import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { products } from "./support/fixtures";
import { renderApp } from "./support/render-app";
import { server } from "./support/server";

describe("product details page", () => {
  it("opens when the customer clicks a product tile, showing the product's details", async () => {
    server.use(http.get("/api/products/5", () => HttpResponse.json(products.ring)));
    const { user } = renderApp("/");

    await user.click(await screen.findByRole("link", { name: /Gold Dragon Ring/ }));

    expect(await screen.findByRole("heading", { level: 1, name: "Gold Dragon Ring" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Gold Dragon Ring" })).toHaveAttribute("src", products.ring.imageUrl);
    expect(screen.getByText("$695.00")).toBeInTheDocument();
    expect(screen.getByText("Gold Dragon Ring: full description.")).toBeInTheDocument();
    const details = screen.getByRole("article");
    expect(within(details).getByRole("link", { name: "Jewelery" })).toHaveAttribute("href", "/category/jewelery");
  });

  it("tells the customer when the product does not exist", async () => {
    server.use(
      http.get("/api/products/999", () =>
        HttpResponse.json({ error: { code: "NOT_FOUND", message: "Product not found" } }, { status: 404 }),
      ),
    );

    renderApp("/product/999");

    expect(await screen.findByRole("heading", { name: "Product not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to the home page" })).toHaveAttribute("href", "/");
  });
});
