import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { featuredProducts, products } from "./support/fixtures";
import { server } from "./support/server";
import { renderApp } from "./support/render-app";

describe("home page", () => {
  it("shows the owner's 5 featured products, each linking to its details page", async () => {
    server.use(http.get("/api/featured", () => HttpResponse.json(featuredProducts)));

    renderApp("/");

    const featured = await screen.findByRole("region", { name: "Featured products" });
    const tiles = within(featured).getAllByRole("listitem");
    expect(tiles).toHaveLength(5);

    const firstTile = within(tiles[0]!);
    expect(firstTile.getByRole("link", { name: /WD 2TB Hard Drive/ })).toHaveAttribute("href", "/product/9");
    expect(firstTile.getByRole("img", { name: "WD 2TB Hard Drive" })).toHaveAttribute(
      "src",
      products.hardDrive.imageUrl,
    );
    expect(firstTile.getByText("$64.00")).toBeInTheDocument();
    expect(within(tiles[2]!).getByText("$695.00")).toBeInTheDocument();
  });
});

describe("home page while loading and on failure", () => {
  it("tells the customer products are loading until they arrive", async () => {
    let release!: () => void;
    const released = new Promise<void>((resolve) => (release = resolve));
    server.use(
      http.get("/api/featured", async () => {
        await released;
        return HttpResponse.json(featuredProducts);
      }),
    );

    renderApp("/");

    expect(await screen.findByRole("status")).toHaveTextContent("Loading featured products…");
    release();
    const featured = await screen.findByRole("region", { name: "Featured products" });
    expect(await within(featured).findAllByRole("listitem")).toHaveLength(5);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows the API's message when products can't be loaded, and recovers on retry", async () => {
    server.use(
      http.get("/api/featured", () =>
        HttpResponse.json(
          {
            error: {
              code: "UPSTREAM_UNAVAILABLE",
              message: "Product information is temporarily unavailable. Please try again shortly.",
            },
          },
          { status: 502 },
        ),
      ),
    );
    const { user } = renderApp("/");

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Product information is temporarily unavailable. Please try again shortly.");

    server.use(http.get("/api/featured", () => HttpResponse.json(featuredProducts)));
    await user.click(within(alert).getByRole("button", { name: "Try again" }));

    const featured = await screen.findByRole("region", { name: "Featured products" });
    expect(await within(featured).findAllByRole("listitem")).toHaveLength(5);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
