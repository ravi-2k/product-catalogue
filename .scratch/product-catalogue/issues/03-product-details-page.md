# 03: Product details page

**What to build:** A customer clicking any product tile lands on that product's details page, which shows the image, title, price, the category (as a link to that category) and the full description. Product pages have shareable URLs, and an unknown product ID shows a clear "product not found" state. Covers the **Product page** acceptance criterion.

**Blocked by:** 02: Home page: featured products

**Status:** ready-for-agent

- [ ] The catalogue service gets a product by ID.
- [ ] `GET /api/products/:id` returns 200 with the Product, 404 `NOT_FOUND` for an unknown ID, and 502 when the data source fails.
- [ ] Web: the `/product/:id` route shows the product details page, with loading, error and not-found states. The category is shown as a link to `/category/:slug`.
- [ ] Clicking a product tile (on the home page) opens the matching details page.
- [ ] API tests cover the 200, 404 and 502 responses. A web test covers clicking a tile on the home page and seeing the details page with the right content, plus the not-found state.
