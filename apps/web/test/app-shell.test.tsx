import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "./support/render-app";

describe("app shell", () => {
  it("shows the site header with a link back to the home page", () => {
    renderApp("/");

    const banner = screen.getByRole("banner");
    expect(banner).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Catalogue home" })).toHaveAttribute("href", "/");
  });

  it("shows a not-found page for an unknown URL, with a way back home", () => {
    renderApp("/no/such/page");

    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to the home page" })).toHaveAttribute("href", "/");
  });
});
