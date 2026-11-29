# 02: Home page: featured products

**What to build:** A customer opening the home page sees the 5 **featured** products the store owner chose, as tiles showing image, title and price, in the order the owner configured. Product data comes from Fake Store through the backend's **product source** interface, with an in-memory cache. The owner chooses the featured products in the **featured selection** file. The file is checked when the API starts, and a product ID that doesn't exist is skipped instead of breaking the page. Covers the **Home page** acceptance criterion.

**Blocked by:** 01: Walking skeleton

**Status:** done

- [x] The shared package defines the Product and Category schemas and types. Product ID is a string; price is an amount plus a currency code (USD assumed). ~~It also defines the category-name-to-slug rule.~~ The slug rule lives in the Fake Store adapter instead: turning a source's category names into slugs is specific to that source, and nothing else needs it (YAGNI).
- [x] Product source interface: list products, get a product by ID (nothing for an unknown ID), list categories.
- [x] Fake Store product source: converts Fake Store data into our domain types, has a configurable timeout, and turns network failures, timeouts and non-2xx responses into an "upstream unavailable" error. It's covered by its own adapter test, which uses recorded Fake Store data with `fetch` stubbed.
- [x] Cached product source wraps any product source with a configurable TTL (default 5 minutes). Tests show that repeat calls within the TTL don't reach the underlying source.
- [x] The featured selection file holds exactly 5 home IDs plus a map from category slug to IDs. A wrong shape stops the API from starting (tested). The file path can be overridden with an env setting.
- [x] The catalogue service returns the home featured products in the configured order. An unknown ID is skipped with a logged warning.
- [x] `GET /api/featured` returns 200 with the products, or 502 `UPSTREAM_UNAVAILABLE` when the data source fails.
- [x] Web: the home page shows the featured products in a product grid of product tiles (image with meaningful alt text, title, price formatted with the browser's currency formatter). It has loading and error states. The tiles link to the product URL (the page itself comes in ticket 03).
- [x] API tests (app factory + fake product source) cover the order, skipping unknown IDs, and the 502 response. Web tests (MSW) cover the 5 tiles rendering, the loading state and the error state.
- [x] *(Moved from 01)* A web API client module, the only place that knows `/api` URLs, reads relative `/api` URLs and turns the standard error body into a typed error. Tested through the home page's error state.
- [x] *(Moved from 01)* An unexpected error (e.g. the fake product source throwing a plain `Error`) gives 500 `INTERNAL_ERROR` with a generic message, no stack trace or internal message, and the error is logged.
- [x] Demo: `docker compose up` shows the 5 configured Fake Store products on the home page.
