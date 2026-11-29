# Spec: Product Catalogue PoC

**Status:** `ready-for-agent`
**Source:** synthesised from the requirements brainstorm (`docs/brainstorm/grilling-log.md`) and the challenge brief.
**Tracker:** to be posted as a GitHub issue (label `ready-for-agent`) once the repository exists.

---

## Glossary

| Term | Meaning |
|---|---|
| **Product** | A sellable item in the catalogue, in our own domain shape (not the shape of whichever data source supplies it). |
| **Category** | A group of products, identified by a URL-safe **slug** (e.g. `mens-clothing`) and a display **name** (e.g. "Men's clothing"). |
| **Top rated / Featured** | Products the store owner has *hand-picked* to promote: 5 on the home page, and a separate list for each category. "Top rated" means chosen by the owner, not calculated from review scores. |
| **Featured selection** | The owner's configuration listing which products are featured on the home page and in each category. |
| **Enquiry** | A customer's request for more information about one product, made up of their contact details and an optional message. |
| **Sales inbox** | The email address that receives enquiries. |
| **Product source** | The interface through which the backend gets products and categories. Fake Store API is the first implementation. |
| **Email sender** | The interface through which the backend sends email. SMTP (Mailpit locally) is the first implementation. |

---

## Problem Statement

An entrepreneur wants customers to be able to browse and search their product catalogue, and to ask about products they're interested in. The visual design and real product data aren't ready yet, but they want to start shaping the product now with something they can actually click through.

They've been burned before by prototypes that had to be thrown away. They need this proof of concept to be the foundation of the real product. The product data source, the look and feel, and the email provider will all change, and each change should be a contained replacement, not a rewrite.

Customers today have no way to discover the products or to tell the business they want one. The sales team has no channel for receiving that interest.

## Solution

A React web catalogue backed by a Node API, runnable locally with one command.

- The **home page** shows the 5 products the owner has featured.
- **Category pages** (reachable from a navigation bar on every page) show that category's featured products first, then the rest of the category.
- A **search bar** on every page finds products whose title, description or category contains the search term.
- Clicking any **product tile** opens a product details page.
- The product page has an **Enquire** button. It opens a short contact form; submitting it emails the sales inbox and shows the customer a "Thank you" message.

All product data goes through the backend, which hides the data source behind its own interface. Email delivery is hidden the same way. All visual styling comes from one set of design variables, so the upcoming brand design can be applied in one place.

---

## User Stories

### Browsing: Home
1. As a customer, I want to see the store's featured products when I land on the home page, so that I immediately see what the business most wants to show me.
2. As a customer, I want each featured product to show its image, title and price, so that I can judge at a glance whether it interests me.
3. As a customer, I want to click a featured product tile, so that I can see its full details.
4. As a customer, I want to see a loading indicator while products load, so that I know the page is working.
5. As a customer, I want a clear message if products can't be loaded, so that I'm not left looking at a blank page.
6. As a store owner, I want to choose exactly which 5 products appear on the home page, so that I control what customers see first.
7. As a store owner, I want the home page to still render if one of my chosen products no longer exists, so that one stale entry doesn't break the storefront.

### Browsing: Categories
8. As a customer, I want to see category links on every page, so that I can move between categories from anywhere.
9. As a customer, I want readable category names (e.g. "Men's clothing"), so that I understand what each category contains.
10. As a customer, I want clicking a category to show the top-rated products for that category, so that I see the best of it first.
11. As a customer, I want to also see the other products in that category, so that I can browse everything it offers.
12. As a customer, I want a product to appear only once on a category page, so that the listing isn't repetitive.
13. As a customer, I want category pages to have shareable URLs, so that I can bookmark or send a category to someone.
14. As a customer, I want a clear "category not found" message for an invalid category URL, so that I know the link is wrong rather than the site being broken.
15. As a store owner, I want to choose the top-rated products for each category separately, so that each category promotes what I want.
16. As a store owner, I want a category with no featured products to still list all its products, so that leaving the configuration incomplete doesn't hide anything.
17. As a customer, I want the current category to be highlighted in the navigation, so that I know where I am.

### Search
18. As a customer, I want a search bar on every page, so that I can search wherever I am.
19. As a customer, I want the search to run when I click the search button, so that I control when results load.
20. As a customer, I want pressing Enter in the search bar to also run the search, so that I don't have to reach for the mouse.
21. As a customer, I want to see only products whose text matches my search term, so that the results are relevant.
22. As a customer, I want the search to ignore upper/lower case, so that "JACKET" and "jacket" give the same results.
23. As a customer, I want my search to match product titles, descriptions and category names, so that I find products even if I don't know their exact title.
24. As a customer, I want leading and trailing spaces ignored, so that an accidental space doesn't ruin my search.
25. As a customer, I want a clear "no products match" message when nothing matches, so that I know to try different words.
26. As a customer, I want a hint when I try to search with an empty box, so that I understand why nothing happened.
27. As a customer, I want search results to have a shareable URL that includes my search term, so that I can reload or share the results.
28. As a customer, I want the search box to show my current search term on the results page, so that I can refine it.
29. As a customer, I want to click any search result to see its details, so that searching leads straight to a product.

### Product details
30. As a customer, I want clicking any product tile (home, category or search) to open that product's details page, so that I can learn more.
31. As a customer, I want the details page to show the product's image, title, price, category and full description, so that I can make a decision.
32. As a customer, I want the product's category on the details page to be a link, so that I can browse similar products.
33. As a customer, I want product pages to have shareable URLs, so that I can send a product to someone.
34. As a customer, I want a clear "product not found" message for an invalid product URL, so that I know the product doesn't exist.
35. As a customer, I want prices shown in a consistent currency format, so that I can compare products easily.

### Enquiry
36. As a customer viewing a product, I want an "Enquire" button, so that I can tell the business I'm interested.
37. As a customer, I want clicking Enquire to open a form on the same page, so that the product stays in view while I fill it in.
38. As a customer, I want to give my name and email address, so that sales can contact me.
39. As a customer, I want to optionally give a phone number, so that sales can call me if I prefer.
40. As a customer, I want to optionally add a message, so that I can ask a specific question.
41. As a customer, I want to be told which fields are missing or invalid, next to those fields, so that I can fix them quickly.
42. As a customer, I want the submit button to be disabled while my enquiry is sending, so that I don't submit it twice by accident.
43. As a customer, I want to see a "Thank you" message after submitting, so that I know my enquiry was received.
44. As a customer, I want the "Thank you" message to name the product I asked about, so that I know the enquiry went to the right place.
45. As a customer, I want my typed details kept if sending fails, so that I can retry without retyping.
46. As a customer, I want a clear message if I've sent too many enquiries in a short time, so that I know to wait.
47. As a member of the sales team, I want an email in the sales inbox for every enquiry, so that I can follow up with the customer.
48. As a member of the sales team, I want the email to include the customer's name, email, phone and message, so that I have everything I need to respond.
49. As a member of the sales team, I want the email to identify the product (its name, ID and price), so that I know what the customer wants.
50. As a member of the sales team, I want the email's reply-to set to the customer's address, so that I can reply directly.
51. As a member of the sales team, I want the product name in the email to come from the catalogue, not from what the browser sends, so that the email can't be faked with misleading product details.
52. As a member of the sales team, I want automated bot submissions filtered out, so that the inbox isn't flooded with spam.
53. As a store owner, I want customer-entered text safely escaped in the email, so that a malicious submission can't inject content into the sales inbox.

### Store owner: evolving the product
54. As a store owner, I want to replace the Fake Store data with my real product data later without rebuilding the storefront, so that this proof of concept stays my foundation.
55. As a store owner, I want to switch email providers (e.g. to AWS SES) by changing configuration and one adapter, so that I'm not locked into the local setup.
56. As a store owner, I want the visual design to be replaceable in one place, so that the creative agency's work can be applied without touching every screen.
57. As a store owner, I want my featured selection kept in one clearly structured file, so that I can change featured products without changing code.
58. As a store owner, I want the API to refuse to start if the featured selection file is malformed, so that mistakes are caught immediately instead of producing an odd storefront.
59. As a store owner, I want the site to keep working briefly when the data source is slow, so that customers aren't affected by occasional slowness.

### Reviewer / developer
60. As a reviewer, I want to run the whole system with one command after copying an example env file, so that I can evaluate it in under 10 minutes.
61. As a reviewer, I want to open a local inbox in my browser and see the enquiry email arrive, so that I can verify the enquiry criterion end to end.
62. As a reviewer, I want no secrets or paid accounts required, so that I can run it straight away.
63. As a developer, I want product and enquiry types shared between the web app and the API, so that the two can't drift apart.
64. As a developer, I want every API error to have one consistent shape, so that the client can handle all errors the same way.
65. As a developer, I want internal errors logged on the server but never shown to customers in detail, so that implementation details don't leak.
66. As a developer, I want automated tests covering every acceptance criterion, so that I can change the code with confidence.
67. As a developer, I want the API to report its health, so that container orchestration (locally or on AWS) can check that it's up.
68. As a developer, I want configuration checked at startup with clear error messages, so that a misconfigured deployment fails fast.

---

## Implementation Decisions

### Stack & structure
- **Client:** React with TypeScript, built with Vite, with React Router for URL-based pages. Data fetching uses small custom hooks over `fetch` (no data-fetching library), and each hook exposes loading, error and data states.
- **Backend:** Node with TypeScript and Express. Request validation uses zod.
- **Monorepo** with npm workspaces and three packages: the **web** app, the **api**, and a **shared** package.
- The **shared** package is a dependency of both the web app and the API. It contains:
  - the zod schemas and inferred types for Product, Category, the enquiry input and the API error body
  - the slug rules for category names
- **Styling:** CSS Modules for scoped component styles. All colours, spacing, typography, radii and shadows are CSS variables in a single design-tokens stylesheet, and components may only reference those variables.

### Backend modules
1. **Config:** reads environment variables, checks them with a zod schema at startup, and exits with a readable error if they're invalid. Settings:
   - port
   - Fake Store base URL
   - upstream timeout
   - cache TTL
   - featured selection file path
   - SMTP host and port
   - sales inbox address
   - "from" address
   - enquiry rate-limit window and maximum
2. **Product source (interface):** `listProducts()`, `getProduct(id)` (returns nothing for an unknown ID) and `listCategories()`. All three return our domain types.
   - **Fake Store product source:** the only module that knows Fake Store's URLs and response shapes. It converts Fake Store products into our Product type (see the domain model below), turns category names into slugs, and applies a request timeout. Network failures, timeouts and non-2xx responses become a typed "upstream unavailable" error.
   - **Cached product source:** wraps any product source and caches results in memory for a configurable time (default 5 minutes). Swapping the data source never requires changes to the cache or anything above it.
3. **Featured selection:** loads and checks the featured selection file at startup. Shape: exactly 5 home product IDs, plus a map from category slug to a list of product IDs. A wrong shape stops the API from starting. A well-formed ID that doesn't match a product is skipped at request time with a logged warning.
4. **Catalogue service:** the main module, and the only one route handlers call for product data. It depends on a product source and the featured selection. Operations:
   - get the home featured products (in the order configured, unknown IDs skipped)
   - list categories
   - get a category page: the category plus `topRated` (configured order) and `others` (the rest of the category, no duplicates). Returns "not found" for an unknown slug.
   - search(term): trims the term and matches it case-insensitively against title, description and category name. The matching lives here, so it can later be handed to a real search engine.
   - get a product by ID
5. **Email sender (interface):** `send({ to, from, replyTo, subject, text, html })`.
   - **SMTP email sender:** built on a standard Node SMTP library, configured from env. Mailpit locally, and any SMTP relay (including AWS SES SMTP) later. An SES API adapter would be a second implementation.
6. **Enquiry service:** takes a checked enquiry and:
   - looks the product up through the catalogue service (unknown → "not found")
   - writes a plain-text and an HTML email, escaping everything the customer typed
   - sends it to the sales inbox with reply-to set to the customer
   - turns a send failure into an "email delivery failed" error

   It never trusts product details sent by the client; only the product ID is accepted.
7. **HTTP layer:**
   - an **app factory** that takes its dependencies (product source, email sender, featured selection, config) and returns the Express app. This is the main point where tests connect (see Testing Decisions).
   - route handlers that check params, query and body against the shared schemas
   - a per-IP rate limiter on enquiry submission
   - standard security headers, a JSON body size limit, and trust-proxy enabled (the API runs behind nginx)
   - a single error-handling middleware that converts every error into the standard error body
   - a separate entry point that reads config, wires up the real adapters and starts listening

### Domain model (shared)
- **Product:**
  - `id` (string, so that non-numeric IDs from a future data source fit)
  - `title`, `description`
  - `price`: an amount in decimal currency units plus a currency code. USD is assumed for Fake Store.
  - `imageUrl`
  - `category`: slug and name
- **Category:** `slug`, `name`
- **Enquiry input:**
  - `productId`: required
  - `name`: required, trimmed, 1–100 characters
  - `email`: required, valid email, max 254 characters
  - `phone`: optional, up to 30 characters of digits, spaces and `+-()`
  - `message`: optional, up to 2000 characters
  - `website`: a honeypot field that real users never see and must leave empty
- **API error body:** `{ error: { code, message, details? } }`. `details` holds per-field validation messages.

### API contract
All routes are under `/api` and return JSON.

| Method & path | Success | Errors |
|---|---|---|
| `GET /api/health` | 200 `{ status: "ok" }` | — |
| `GET /api/featured` | 200 `Product[]` (home featured, configured order) | 502 |
| `GET /api/categories` | 200 `Category[]` | 502 |
| `GET /api/categories/:slug` | 200 `{ category, topRated: Product[], others: Product[] }` | 404, 502 |
| `GET /api/products?q=` | 200 `Product[]`. With no `q`, all products; with `q`, the matches. | 400 (`q` present but blank or over 100 chars), 502 |
| `GET /api/products/:id` | 200 `Product` | 404, 502 |
| `POST /api/enquiries` | 201 `{ status: "received" }` | 400 (with field details), 404 (unknown product), 429, 502 (email delivery failed) |

- Error codes: `VALIDATION_ERROR`, `NOT_FOUND`, `RATE_LIMITED`, `UPSTREAM_UNAVAILABLE`, `EMAIL_DELIVERY_FAILED`, `INTERNAL_ERROR`. A 500 never includes a stack trace or the internal error message.
- If the honeypot field is filled, the API returns the normal 201 response **without** sending an email, so bots get no signal.
- List endpoints return bare arrays without pagination (about 20 products). Adding limit/cursor parameters later won't break existing clients.

### Web app
- **Routes:**
  - `/`: Home
  - `/category/:slug`: Category
  - `/search?q=`: Search results
  - `/product/:id`: Product details
  - anything else: Not found
- **Layout:** a header on every page with the brand/home link, the category links (from the categories endpoint, with the current one highlighted) and the search form.
- **API client module:** the only place that knows API URLs. Calls are relative to `/api`. It reads the standard error body into a typed error the UI can show.
- **Data hooks:** one per resource (featured, categories, category page, search, product). Each returns loading, error and data states, and cancels in-flight requests when the page or inputs change.
- **Components:**
  - **ProductTile:** a link to the product showing image, title and price.
  - **ProductGrid**
  - **SearchForm:** controlled input. Submits on button click or Enter. A blank submit shows a hint instead of navigating.
  - **EnquiryForm:** opens inline after clicking Enquire. It validates on the client with the shared schema, shows field errors next to each field, disables submit while sending, and maps server field errors back to their fields. On success the form is replaced by a "Thank you" message naming the product. On failure it shows an error banner and keeps the input.
  - Shared loading, error and empty-state components.
- **Accessibility basics:** labelled inputs, error messages linked to their fields, a live region announcing the "Thank you" and error messages, meaningful image alt text, and semantic headings and links.
- Prices are formatted with the browser's built-in currency formatter, using the product's currency.

### Runtime & delivery
- **docker compose** runs three services:
  - **web:** a multi-stage build that produces the static app, served by nginx. nginx forwards `/api` to the api service, so the browser talks to one address and no CORS setup is needed.
  - **api:** a multi-stage Node build, run as a non-root user, with a container health check on the health endpoint.
  - **mailpit:** the SMTP server plus an inbox UI.
- Reviewer flow: copy the example env file, then `docker compose up`. The web app and the Mailpit inbox each open on a local port.
- Development flow: `npm run dev` starts the API and the Vite dev server, with Vite forwarding `/api` to the API.
- AWS compatibility: each service is a standard container image that can run on ECS/Fargate or App Runner. SMTP settings can point at SES. No infrastructure-as-code is included in the PoC.
- No secrets are committed. The example env file has working local defaults.

---

## Testing Decisions

**What makes a good test here:** it exercises behaviour through a public boundary (HTTP requests and responses, or what the user sees and does in the UI) and asserts on results visible from outside. Tests don't reach into private functions, component state or module internals, so internals can be refactored without rewriting tests. Fakes replace **only** the external systems (the product source, the email sender and the network), never our own modules.

**Seams (agreed):**
1. **API seam: the app factory.** Tests build the app with an in-memory fake product source (a fixed set of products across 2–3 categories), a recording fake email sender, and a test featured selection. They make real HTTP requests with supertest. Covers:
   - featured products in the configured order, with unknown IDs skipped
   - categories list, category page `topRated`/`others` without duplicates, and 404 for an unknown slug
   - search: case-insensitive, matches title, description and category, trims, a non-match returns an empty list, a blank `q` returns 400
   - product by ID, and 404
   - enquiry: success sends exactly one email to the sales inbox, with the escaped content, the server-side product name and the customer as reply-to; validation 400 with field details; unknown product 404; honeypot gets 201 with no email sent; rate limit 429; email sender failure 502
   - data source failure gives 502 with the standard error body and no internal details
   - malformed featured selection is rejected at startup
2. **Web seam: whole app at a route, network faked with MSW.** Tests render the full app (router included) at a URL, with MSW handlers returning API responses. Covers:
   - the home page shows the featured tiles
   - a category link shows the top-rated and "more" sections
   - typing a term and clicking search shows only the matching results, and Enter also searches
   - a blank search shows a hint
   - clicking a tile opens the details page
   - Enquire → fill the form → submit → "Thank you" message
   - client-side validation messages
   - a server field error mapped to its field
   - a server failure keeps the input
   - loading and error states render
3. **Adapter seam: Fake Store product source.** A small test using recorded Fake Store data, with `fetch` stubbed. Checks the conversion into our domain types and the category slug conversion, and that timeouts and non-2xx responses become "upstream unavailable". This catches changes in Fake Store's data format without depending on the live service.

- **Test runner:** Vitest across all workspaces, with jsdom and React Testing Library for the web app. One root command runs everything.
- **Prior art:** none, since this is a new codebase. These tests set the patterns that later features follow.
- **Deliberately not tested:** the real SMTP send (checked by hand via Mailpit), nginx and Docker wiring (checked by hand following the README), and pure styling.

---

## Out of Scope

- Admin UI or authentication for managing the featured selection (it's edited as a file).
- Shopping cart, checkout, payments, user accounts and wishlists.
- Saving enquiries in a database, sending the customer an acknowledgement email, and CRM integration.
- Pagination, sorting, filtering by price or rating, and typo-tolerant or ranked search.
- The final brand design. Only a clean, neutral theme defined by design variables is in scope.
- Server-side rendering, SEO tuning, internationalisation and multi-currency.
- Browser end-to-end tests (Playwright) and CI pipelines.
- AWS infrastructure-as-code and real deployment.
- Image optimisation or a CDN.
- Analytics and monitoring beyond structured server logs and a health endpoint.

## Further Notes

- **Assumptions to record in DECISIONS.md:**
  - "Top rated" means hand-picked by the owner, not calculated from review scores.
  - Each category has its own featured list.
  - The currency is assumed to be USD.
  - There's no pagination, because the catalogue has about 20 products.
  - Search is a plain case-insensitive text match across title, description and category.
  - The email is the record of an enquiry (no database).
  - A single sales inbox address is set by configuration.
- **Time-box:** 2–3 hours. If time runs short, cut in this order:
  1. client-side highlighting of the active category
  2. the per-IP rate limiter (record as a next-day item)
  3. the adapter test, folded into the API tests

  The critical path (the five acceptance criteria plus their API and web tests) must not be cut.
- **Next day:**
  - Playwright end-to-end tests for the acceptance criteria
  - an admin UI to manage the featured selection
  - saving enquiries, plus retry or an outbox when email fails
  - an SES adapter and AWS infrastructure-as-code
  - CI running the tests and building the images
  - pagination and a real search engine behind the catalogue service
- **Next step:** break this spec into vertical-slice tickets with `/to-tickets`, then build each ticket with `/tdd`.
