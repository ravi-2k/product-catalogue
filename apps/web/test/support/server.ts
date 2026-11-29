import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { categories, categoryPageFor, featuredProducts } from "./fixtures";

/**
 * Default happy-path responses, so tests that are not about data (e.g. the app shell) can render any page.
 * Tests override these with `server.use(...)` for the behaviour they exercise.
 */
export const defaultHandlers = [
  // The header loads the category list on every page.
  http.get("/api/categories", () => HttpResponse.json([categories.mens, categories.jewelery, categories.electronics])),
  http.get("/api/featured", () => HttpResponse.json(featuredProducts)),
  // Product pages load "More in <category>" in the background.
  http.get("/api/categories/:slug", ({ params }) => {
    const page = categoryPageFor(String(params.slug));
    return page
      ? HttpResponse.json(page)
      : HttpResponse.json({ error: { code: "NOT_FOUND", message: "Category not found" } }, { status: 404 });
  }),
];

/** The fake network for web tests. Requests without a handler fail the test. */
export const server = setupServer(...defaultHandlers);
