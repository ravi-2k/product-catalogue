import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { products } from "./support/fixtures";
import { renderApp } from "./support/render-app";
import { server } from "./support/server";

/** Answers searches with canned results and records which terms the UI asked for. */
function respondToSearch(results: Record<string, unknown[]>) {
  const requestedTerms: (string | null)[] = [];
  server.use(
    http.get("/api/products", ({ request }) => {
      const q = new URL(request.url).searchParams.get("q");
      requestedTerms.push(q);
      return HttpResponse.json(results[q ?? ""] ?? []);
    }),
  );
  return requestedTerms;
}

describe("search", () => {
  it("shows only the products matching the term when the customer clicks Search", async () => {
    const requestedTerms = respondToSearch({ ring: [products.ring] });
    const { user } = renderApp("/");

    await user.type(screen.getByRole("searchbox", { name: "Search products" }), "ring");
    await user.click(screen.getByRole("button", { name: "Search" }));

    const results = await screen.findByRole("region", { name: 'Results for "ring"' });
    expect(within(results).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      expect.stringContaining("Gold Dragon Ring"),
    ]);
    expect(requestedTerms).toEqual(["ring"]);
  });

  it("also searches when the customer presses Enter", async () => {
    respondToSearch({ drive: [products.hardDrive] });
    const { user } = renderApp("/");

    await user.type(screen.getByRole("searchbox", { name: "Search products" }), "drive{Enter}");

    const results = await screen.findByRole("region", { name: 'Results for "drive"' });
    expect(within(results).getAllByRole("listitem")).toHaveLength(1);
  });

  it("asks for a term instead of searching when the box is empty", async () => {
    const requestedTerms = respondToSearch({});
    const { user } = renderApp("/");

    await user.type(screen.getByRole("searchbox", { name: "Search products" }), "   ");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByText("Enter a search term")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Search products" })).toHaveAccessibleDescription(
      "Enter a search term",
    );
    expect(requestedTerms).toEqual([]);
    expect(screen.getByRole("heading", { level: 1, name: "Featured products" })).toBeInTheDocument();
  });

  it("hides the empty-search hint when the customer clicks outside the search box (after pressing Enter)", async () => {
    respondToSearch({});
    const { user } = renderApp("/");
    const searchbox = screen.getByRole("searchbox", { name: "Search products" });

    await user.type(searchbox, "{Enter}");
    expect(screen.getByText("Enter a search term")).toBeInTheDocument();

    await user.click(document.body);

    expect(screen.queryByText("Enter a search term")).not.toBeInTheDocument();
    expect(searchbox).not.toHaveAttribute("aria-invalid");
  });

  it("hides the empty-search hint when the customer clicks outside (after clicking the Search button)", async () => {
    respondToSearch({});
    const { user } = renderApp("/");

    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByText("Enter a search term")).toBeInTheDocument();

    await user.click(document.body);

    expect(screen.queryByText("Enter a search term")).not.toBeInTheDocument();
  });

  it("hides the empty-search hint as soon as the customer starts typing", async () => {
    respondToSearch({});
    const { user } = renderApp("/");
    const searchbox = screen.getByRole("searchbox", { name: "Search products" });

    await user.type(searchbox, "{Enter}");
    expect(screen.getByText("Enter a search term")).toBeInTheDocument();

    await user.type(searchbox, "r");

    expect(screen.queryByText("Enter a search term")).not.toBeInTheDocument();
  });

  it("tells the customer when no products match", async () => {
    respondToSearch({});

    renderApp("/search?q=bicycle");

    expect(await screen.findByText('No products match "bicycle". Try a different word.')).toBeInTheDocument();
  });

  it("keeps the current term in the search box on the results page, so it can be refined", async () => {
    respondToSearch({ ring: [products.ring] });

    renderApp("/search?q=ring");

    await screen.findByRole("region", { name: 'Results for "ring"' });
    expect(screen.getByRole("searchbox", { name: "Search products" })).toHaveValue("ring");
  });
});
