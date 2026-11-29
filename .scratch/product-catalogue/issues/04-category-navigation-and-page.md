# 04: Category navigation & page

**What to build:** On every page, the header shows links to all categories (from the API) with readable names, and the current category is highlighted. Clicking a category opens its page, which shows the owner's **top rated** products for that category first, then the other products in the category under "More in this category". No product appears twice. A category with no configured top-rated products still lists all its products. An unknown category slug shows a "category not found" state. Covers the **Category page** acceptance criterion.

**Blocked by:** 02: Home page: featured products

**Status:** ready-for-agent

- [ ] The catalogue service lists categories and returns a category page: the category, `topRated` in configured order (unknown IDs skipped), and `others` (the rest of the category, no duplicates). An unknown slug is "not found".
- [ ] `GET /api/categories` returns 200 with a list of `{slug, name}`.
- [ ] `GET /api/categories/:slug` returns 200 `{ category, topRated, others }`, 404 for an unknown slug, and 502 when the data source fails.
- [ ] Web: the header shows the category links on every page, with the current one highlighted. The `/category/:slug` route shows a "Top rated" section and a "More in this category" section using the product grid and product tiles, with loading, error and not-found states.
- [ ] API tests cover the category list, `topRated`/`others` with no duplicates, a category with no configured top-rated products, the unknown slug, and the 502 response. A web test covers clicking a header category link and seeing both sections.
