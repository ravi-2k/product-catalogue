import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { featuredProducts } from "./fixtures";

/**
 * Default happy-path responses, so tests that are not about data (e.g. the app shell) can render any page.
 * Tests override these with `server.use(...)` for the behaviour they exercise.
 */
export const defaultHandlers = [http.get("/api/featured", () => HttpResponse.json(featuredProducts))];

/** The fake network for web tests. Requests without a handler fail the test. */
export const server = setupServer(...defaultHandlers);
