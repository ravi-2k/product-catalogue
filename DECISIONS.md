# Decisions and assumptions

How the gaps in the acceptance criteria were filled, what was cut, and how this proof of concept is meant to grow.
The full question-by-question reasoning is in [docs/brainstorm/grilling-log.pdf](docs/brainstorm/grilling-log.pdf) (20 decisions made before any code), and the spec is in [docs/SPEC.md](docs/SPEC.md).

## Assumptions where the criteria were unclear

| Criterion / gap | Assumption | Why |
|---|---|---|
| "I have chosen 5 products to be **top rated**" | "Top rated" means **hand-picked by the store owner**, not calculated from Fake Store's review scores. The owner lists product ids in a config file (`apps/api/config/featured.json`). | The criterion says *I have chosen*. A file is the simplest thing an owner can edit today, and it sits behind one module that a CMS or admin UI can replace. |
| Category page "top rated products for that category" | **Each category has its own hand-picked list** in the same file, shown first, then every other product in the category, with no duplicates. A category with no picks just lists everything. | Keeps "top rated" meaning the same thing everywhere. Filtering the 5 home picks by category would leave most categories empty. |
| A featured id that doesn't exist, or is in a different category | **Skipped and logged as a warning**; the page still renders. A *malformed* file (wrong shape, not exactly 5 home ids) **stops the API at startup**. | Catalogue data changes after deploy, so a stale id shouldn't take the storefront down. A typo in the file should fail loudly and immediately. |
| Search: "text matching that search term" | **Case-insensitive substring match** on title, description and category name. Spaces around the term are ignored. Runs on the button **or Enter**. Results have a shareable URL (`/search?q=`). An empty term shows a hint and sends no request. | Covers what a customer would expect from ~20 products without pretending to be a search engine. The matching lives in one function, so a real search engine can replace it. |
| Enquiry: "my contact details" | **Name and email required; phone and message optional.** | Enough for sales to respond, without asking for more than needed. |
| Enquiry: "the sales inbox will receive an email" | **One sales inbox, set by config** (`SALES_INBOX_EMAIL`). Locally every email lands in Mailpit. **The email is the record of the enquiry**: no database. Reply-to is the customer, so sales can just hit Reply. | Meets the criterion with no paid services or accounts. A database adds migrations and setup for no visible gain in a PoC. |
| What the enquiry email says about the product | The API **looks the product up itself** from the id. Product names or prices sent by the browser are ignored. | Stops anyone faking a misleading product name or price in the sales inbox. |
| Currency | Fake Store prices have no currency, so **USD is assumed**. Prices are formatted for the **store's market (en-US)**, not each visitor's browser locale, so customers and the sales email see the same "$55.99". | One consistent price display. The locale is one constant. |
| Pagination | **None.** Fake Store has 20 products. | Adds code with no visible benefit. List endpoints return plain arrays, so `limit`/`cursor` parameters can be added later without breaking clients. |
| Platform | **Responsive web** (desktop to 390px phones) rather than a native app. | Fastest for a reviewer to run, and reaches mobile users too. |

## Requirements dropped or simplified, and why

- **No admin UI for choosing featured products:** it's edited as a JSON file. An admin UI needs authentication and storage, which would be most of the time-box for one screen. It sits behind one module, so a later admin UI replaces the file reader only.
- **No database:** enquiries live as emails. Trade-off: if the email provider is down, the customer sees an error and can retry, but nothing is queued. That's acceptable for a PoC and the first "next day" item.
- **No browser end-to-end tests (Playwright).** The critical path is covered at the API and full-app UI level (86 tests), and the whole stack was checked by hand and with scripted Chrome runs. End-to-end tests are the first testing item for the next day.
- **In-memory cache and rate limiter** are per process. Correct for one instance. Several instances would need a shared store (Redis or ElastiCache) behind the same interfaces.
- **The email is sent synchronously** inside the request. It's simple and gives the customer an honest success or failure. A queue would make it resilient, at the cost of infrastructure.
- **No infrastructure-as-code.** The containers are AWS-ready (see below), but writing CDK or Terraform no one runs in this review would be untested code.
- **The look and feel is a neutral placeholder**, because the creative work is still in progress. It was still polished (bento home, framed cards, responsive, WCAG AA contrast), since a PoC the owner clicks through has to feel credible.

## How the design supports growth beyond the PoC

The brief names three things that will change. Each is a single replaceable piece:

| Will change | Where it's isolated | What replacing it means |
|---|---|---|
| **Product data source** | `ProductSource` interface (`listProducts`, `getProduct`, `listCategories`). `FakeStoreProductSource` is the only code that knows Fake Store's URLs or data shape, and it checks that data at the boundary, so an upstream change becomes a clean 502, not broken UI. | Write one new adapter (database, PIM, Shopify, …) and wire it in `server.ts`. The cache, catalogue service, routes and UI don't change. |
| **Email provider** | `EmailSender` interface. `SmtpEmailSender` is the only code that knows SMTP. | Amazon SES works today through config alone (SES's SMTP endpoint). An SES-API or SendGrid adapter is one new file. |
| **Look and feel** | **Design tokens**: every colour, font, spacing, radius, shadow and motion value is a CSS variable in `apps/web/src/styles/tokens.css`. Components use only those variables. | Apply the brand by editing one file. Fonts are self-hosted npm packages. |

Other choices that keep the PoC growing instead of being rewritten:
- **Shared contract:** `packages/shared` holds the zod schemas for products, categories, enquiries, search terms and errors, used by both the web app and the API. Validation can't drift between client and server, and the web app checks API responses against the same schemas.
- **`createApp(deps)` factory:** the API is built from its dependencies and never reads env or opens sockets itself. That's what makes the tests fast and real, and it's where a new adapter plugs in.
- **Thin HTTP layer and services:** routes validate input and call the catalogue or enquiry service. New channels (a mobile app, an admin API) reuse the services.
- **One error format and error codes** (`VALIDATION_ERROR`, `NOT_FOUND`, `RATE_LIMITED`, `UPSTREAM_UNAVAILABLE`, `EMAIL_DELIVERY_FAILED`, `INTERNAL_ERROR`): clients branch on codes, never on message text, and internal errors never leak.
- **Configuration checked at startup, fail fast:** a bad deploy stops at boot with a readable message instead of misbehaving.
- **AWS-compatible runtime:** both services are standard, non-root container images with health checks, ready for ECS/Fargate or App Runner behind a load balancer. Structured JSON logs work with CloudWatch. nginx re-resolves the API's address at request time, because container IPs change on every deploy. The API trusts exactly one proxy hop, so the rate limit can't be bypassed with a spoofed `X-Forwarded-For`.
- **Security basics:** helmet headers, a JSON body size limit, server-side validation, HTML-escaped email content, a hidden honeypot field (bots get a normal reply but nothing is sent), and a per-IP rate limit on enquiries.

## What I'd do next with another day

1. **Playwright end-to-end tests** for the five acceptance criteria against `docker compose`, including reading the email from Mailpit's API, run in **CI** (GitHub Actions) with typecheck, unit tests and image builds.
2. **Make enquiries durable:** store each enquiry, then send the email from a queue with retries (e.g. SQS + a worker), so an email outage never loses a lead. Add an acknowledgement email to the customer.
3. **An admin UI for featured products** behind authentication (e.g. Cognito), replacing the JSON file.
4. **AWS deployment as code** (CDK): ECS/Fargate behind an ALB, the SES adapter, ElastiCache for the shared cache and rate limit, and secrets in Secrets Manager.
5. **Product discovery:** sorting and filters on category pages, pagination once the real catalogue is larger, and a real search engine (e.g. OpenSearch) behind the catalogue service's `search`.
6. **When the brand lands:** apply the tokens, then add a favicon and social-sharing (Open Graph) tags, and consider server-side rendering if SEO matters for product pages.
