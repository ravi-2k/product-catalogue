# Product Catalogue: proof of concept

A small product catalogue where customers browse featured products, categories and search results, view a product, and send an enquiry that emails the sales inbox.

It is built as **the foundation of the real product, not a throwaway prototype**. The product data source, the look and feel, and the email provider are each behind a clear boundary, so each can be replaced without a rewrite (see [DECISIONS.md](DECISIONS.md)).

| | |
|---|---|
| **Client** | React 19 + TypeScript (Vite, React Router) |
| **Backend** | Node.js + TypeScript (Express 5, zod) |
| **Data** | [Fake Store API](https://fakestoreapi.com), reached only through the backend |
| **Email** | SMTP. Locally [Mailpit](https://mailpit.axllent.org) catches every email in a web inbox |
| **Tests** | Vitest: 86 tests across API, adapter and UI |

Also see: [DECISIONS.md](DECISIONS.md) (assumptions, cuts, how it grows) · [AI_USAGE.md](AI_USAGE.md) (how AI was directed) · [docs/SPEC.md](docs/SPEC.md) (spec).

---

## Run it (about 3 minutes)

**Prerequisites:** Docker Desktop (or Docker Engine with Compose v2). Nothing else; no accounts or paid services.

```bash
git clone https://github.com/ravi-2k/product-catalogue.git && cd product-catalogue
git checkout feat/product-catalogue   # the work is on this branch (open PR into main)
cp .env.example .env
docker compose up --build
```

When the logs show `API listening on port 3000`, open:

| What | URL |
|---|---|
| Storefront | http://localhost:8080 |
| Sales inbox (Mailpit) | http://localhost:8025 |
| API health check | http://localhost:8080/api/health |

Stop with `Ctrl+C`, or `docker compose down`.

> Needs internet access: the API fetches products from fakestoreapi.com. If ports 8080, 8025 or 1025 are taken, change `WEB_PORT`, `MAILPIT_UI_PORT` or `MAILPIT_SMTP_PORT` in `.env`.

### Try the acceptance criteria

| Criterion | How to check it |
|---|---|
| **Home page**: 5 chosen "top rated" products | Open http://localhost:8080. The 5 products configured in `apps/api/config/featured.json` are shown. |
| **Category page**: top rated, then more | Click a category in the header, e.g. *Electronics*: a "Top rated" row, then "More in Electronics". |
| **Search**: only matching products | Type `jacket` and click **Search** (or press Enter). Try `cotton` (matches descriptions) and an empty search (shows a hint). |
| **Product page** | Click any product tile. |
| **Enquiry**: email + "Thank you" | On a product page click **Enquire**, fill in the form and click **Send enquiry**. You'll see "Thank you", and the email appears at http://localhost:8025. |

---

## Choice of client and backend, and why

- **React + TypeScript web app.** A reviewer can run it with one command and no simulator or emulator. It's also the strongest fit for the developer's experience, which matters because the code has to be explained and changed live in the interview.
- **Node.js + TypeScript backend.** The same language on both sides lets the web app and API **share one set of zod schemas** (`packages/shared`) for products, categories, enquiries, search terms and errors. A form and the API can't disagree about what's valid.
- **Express** over Fastify: chosen for familiarity and ease of explanation (Fastify was the AI's recommendation; see AI_USAGE.md). **Plain `fetch` hooks** over TanStack Query: fewer dependencies for five read-only pages.

---

## Project layout

```
packages/shared   zod schemas + types shared by web and api (the contract between them)
apps/api          Express API
  src/app.ts            createApp(deps): builds the app from its dependencies (what the tests use)
  src/server.ts         composition root: reads env, wires the real adapters, starts listening
  src/catalogue/        catalogue service, ProductSource port, cache, featured selection
  src/sources/          Fake Store adapter (the ONLY code that knows Fake Store)
  src/email/            EmailSender port + SMTP adapter (the ONLY code that knows SMTP)
  src/enquiries/        enquiry service + email template
  src/http/             routes, validation, uniform error handling
  config/featured.json  the store owner's featured ("top rated") products
apps/web          React app (Vite)
  src/api/client.ts     the ONLY code that knows /api URLs
  src/styles/tokens.css design tokens: the ONLY place colours, type and spacing are defined
docs/             spec, requirements brainstorm (md + pdf), AI usage working notes
.scratch/…/issues the 7 vertical-slice tickets the work was planned and built in
```

---

## Configuration

All settings are environment variables with working local defaults in [`.env.example`](.env.example). The API checks them at startup and stops with a readable message if any is invalid. No secrets are needed or committed.

| Setting | Default | Purpose |
|---|---|---|
| `WEB_PORT` / `MAILPIT_UI_PORT` / `MAILPIT_SMTP_PORT` | 8080 / 8025 / 1025 | Host ports (docker compose) |
| `PORT` | 3000 | API port |
| `FAKESTORE_BASE_URL` | https://fakestoreapi.com | Product data source |
| `UPSTREAM_TIMEOUT_MS` | 5000 | Give up on a slow data source (the customer sees a friendly error) |
| `PRODUCT_CACHE_TTL_SECONDS` | 300 | In-memory product cache; `0` disables it |
| `FEATURED_SELECTION_PATH` | *(empty: use `apps/api/config/featured.json`)* | The owner's featured products |
| `SALES_INBOX_EMAIL` | sales@catalogue.local | Where enquiries are sent |
| `EMAIL_FROM` | Catalogue &lt;no-reply@catalogue.local&gt; | Sender of enquiry emails |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | localhost / 1025 / false | SMTP server (compose points the API at Mailpit) |
| `SMTP_USER` / `SMTP_PASSWORD` | *(empty)* | SMTP relay credentials, e.g. Amazon SES. Never commit real values. |
| `ENQUIRY_RATE_LIMIT_WINDOW_MINUTES` / `ENQUIRY_RATE_LIMIT_MAX` | 15 / 5 | Max enquiries per visitor per window |

### Changing the featured ("top rated") products

Edit [`apps/api/config/featured.json`](apps/api/config/featured.json):

```json
{
  "home": ["1", "5", "9", "15", "13"],
  "categories": { "electronics": ["9", "14"], "jewelery": ["5", "8"] }
}
```

`home` must list exactly 5 product ids. Each category slug lists its top rated ids in display order. Then rebuild: `docker compose up --build -d`. A malformed file stops the API at startup with a message naming the problem (`docker compose logs api`). An id that doesn't exist (or belongs to another category) is skipped and logged, so the storefront keeps working.

---

## Development

Requires Node.js 22+.

```bash
npm install
npm test               # all 86 tests (API + web)
npm run typecheck      # strict TypeScript across all workspaces
npm run build

docker compose up -d mailpit   # local inbox for enquiries
npm run dev            # API on :3000 + web on http://localhost:5173 (with hot reload; /api forwarded to the API)
```

**Tests** are written test-first and test behaviour through three agreed boundaries only:
1. **API:** the real app built by `createApp()`, called over HTTP with supertest. Only the external systems (product source, email sender) are faked.
2. **Web:** the whole app rendered at a URL with the network faked by MSW. Any request without a handler fails the test. Includes automated accessibility checks (axe-core) on every page.
3. **Fake Store adapter:** recorded Fake Store data with `fetch` stubbed, covering conversion into our types plus every failure mode (timeout, error status, unexpected shape, unreachable).

---

## Time spent

See [AI_USAGE.md → Time spent](AI_USAGE.md#time-spent).
