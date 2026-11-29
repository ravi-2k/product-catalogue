# 05: Search

**What to build:** A customer types a term in the header search bar on any page and clicks the search button (or presses Enter). They land on a shareable `/search?q=` results page that shows only products whose title, description or category name contains the term, ignoring case and surrounding spaces. The search box keeps the current term. Nothing matching shows "no products match". Searching with an empty box shows a hint instead of searching. Covers the **Search** acceptance criterion.

**Blocked by:** 02: Home page: featured products

**Status:** ready-for-agent

- [ ] The catalogue service's search trims the term and matches it case-insensitively against title, description and category name.
- [ ] `GET /api/products` returns 200 with all products when `q` is missing, and only the matches when `q` is given. A blank `q`, or one over 100 characters, returns 400 `VALIDATION_ERROR`. A data source failure returns 502.
- [ ] Web: a search form in the header (a labelled, controlled input) submits on the button or Enter and goes to `/search?q=`. A blank submit shows a hint and doesn't navigate. The results page shows the product grid, has an empty state, and pre-fills the input with the current term.
- [ ] API tests cover matching on title, description and category, case-insensitivity, trimming, no matches, and blank and over-long terms. Web tests cover typing a term, clicking search and seeing only the matching tiles, Enter also searching, and the blank-search hint.
