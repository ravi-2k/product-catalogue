# Requirements Brainstorm: Product Catalogue PoC

Design decisions were worked out through a "grilling" session with Claude Code (Opus 5.5), using the `grilling` skill. The open questions were asked in rounds. Each round only contained questions whose prerequisites had already been decided.

---

## Round 1: Foundations

### Q1. Where should the project repo live?
- **Decision:** `~/Desktop/product-catalogue`, with brainstorm artefacts in `docs/brainstorm/`.

### Q2. Which client and backend should we use?
- **Options:** React+TS web / iOS / Android for the client; Node+TS / Laravel for the backend
- **Decision:** React + TypeScript web, with a Node + TypeScript API. Runs with one `docker compose up` (well under the reviewer's 10 minutes), shares TypeScript types between client and API, and matches the developer's expertise.

### Q3. "I have chosen 5 products to be top rated": how does the owner choose?
- **Options:** curated ID list in config / auto by Fake Store rating / admin UI
- **Decision:** a curated list of product IDs in backend config, read through a small interface that can later be swapped for a database or CMS. This fits "I have chosen" literally.

### Q4. How is the enquiry email sent, with no paid services?
- **Options:** SMTP → Mailpit / console log only / Ethereal
- **Decision:** an email-sender interface with an SMTP adapter, sending to Mailpit in docker compose (inbox UI at localhost:8025). Switching to AWS SES later means one new adapter.

---

## Round 2: Architecture & Stack

### Q5. How should the repo be laid out?
- **Options:** npm workspaces monorepo / two separate folders / Turborepo or Nx
- **Decision:** an npm workspaces monorepo: `apps/web`, `apps/api`, and `packages/shared` for the zod schemas and types both sides use.

### Q6. Which Node framework should the API use?
- **Options:** Fastify + zod / Express + zod / NestJS
- **Decision:** Express + zod, the more familiar framework. Validation and error handling are explicit middleware, and tests use supertest.

### Q7. Which frontend tooling should the React app use?
- **Options:** Vite + React Router + TanStack Query / Next.js / Vite + React Router + plain fetch hooks
- **Decision:** Vite + React Router + plain fetch hooks. Fewer dependencies. Loading and error states are handled in small custom hooks.

### Q8. What does "top rated for that category" mean on a category page?
- **Options:** curated per category in the same config / highest Fake Store rating in the category / global featured list filtered by category
- **Decision:** curated per category in the same config (`home: [5 ids]`, `categories: {slug: [ids]}`). The page shows a "Top rated" row, then "More in this category" without duplicates.

### Q9. How should search work?
- **Options:** server-side substring on title, description and category / title only / client-side filtering
- **Decision:** `GET /api/products?q=`, case-insensitive and trimmed, matching title, description and category. Runs on submit (button or Enter) and goes to `/search?q=`. An empty search shows a validation hint. The matching sits behind the product source, so it can be swapped later.

### Q10. Which fields go on the enquiry form, and what happens to each submission?
- **Options:** name, email, phone (optional), message (optional), email only / same plus SQLite / email and message only
- **Decision:** name and email required, phone and message optional, product ID attached automatically (the API looks up the product name itself rather than trusting the client). One shared zod schema validates on both sides. No database: the email is the record. Per-IP rate limit, a hidden honeypot field against bots, and an HTML-escaped email template.

### Q11. How should the API handle Fake Store being slow or unavailable?
- **Options:** ProductSource interface + in-memory TTL cache / adapter with no cache / local JSON snapshot
- **Decision:** a `FakeStoreProductSource` adapter that maps Fake Store data to our own `Product` type, wrapped in a 5-minute in-memory cache, with a timeout on each request. Fake Store failures return 502.

### Q12. How much testing, given the time-box?
- **Options:** Vitest unit + API integration + UI / the same plus one Playwright end-to-end test / backend only
- **Decision:** Vitest unit tests; API integration tests via supertest with a fake product source and fake email sender; React Testing Library tests for search and enquiry → "Thank you". Playwright left as a next-day item.

---

## Round 3: Look & Feel, Runtime, Navigation, Delivery

### Q13. How should styling work, given the look and feel will be replaced?
- **Options:** CSS Modules + CSS-variable design tokens / Tailwind / a component library (MUI, Chakra)
- **Decision:** colours, spacing and fonts as variables in one `tokens.css`. Components use CSS Modules and reference only those variables, so a rebrand is a one-file change.

### Q14. How should the app run locally (reviewer in under 10 minutes)?
- **Options:** docker compose (web via nginx + api + mailpit) / npm run dev only / compose plus an AWS infrastructure stub
- **Decision:** `cp .env.example .env && docker compose up`. nginx serves the built app and forwards `/api` to the api container (one address, no CORS). Mailpit at :8025. `npm run dev` uses Vite's proxy for development. Each Dockerfile can deploy to AWS ECS or App Runner.

### Q15. How does the customer find categories?
- **Options:** API-driven links in the header / home page only / hardcoded in the client
- **Decision:** `GET /api/categories` returns `{slug, name}` pairs. The header shows category links and the search bar on every page. Route `/category/:slug`, and an unknown slug shows a 404 state.

### Q16. How should Git and the PR be handled?
- **Options:** public repo, feature branch, one commit per ticket / private repo plus reviewers / one squashed commit
- **Decision:** a public GitHub repo. `main` starts with a docs-only first commit; the build goes on `feat/product-catalogue` with one commit per ticket; CLAUDE.md committed; the PR into main is left open with a detailed description.

---

## Round 4: Edge Cases & Contracts

### Q17. Where does the featured config live, and what if it's wrong?
- **Options:** featured.json checked at startup / IDs in .env variables / crash on any unknown ID
- **Decision:** `apps/api/config/featured.json`, its shape checked when the API starts (exactly 5 home IDs, a list per category). A wrong shape stops the API from starting. Unknown product IDs are skipped with a logged warning. The path can be overridden with an env setting.

### Q18. What happens when the customer clicks Enquire?
- **Options:** inline form on the product page / modal dialog / separate route
- **Decision:** the form opens inline under the product details; errors show next to each field; the button is disabled while submitting; on success the form is replaced by a "Thank you" message; on server failure an error appears and the typed input is kept.

### Q19. What format should API errors take?
- **Options:** uniform `{error:{code,message,details?}}` / plain status codes + message / RFC 7807 problem+json
- **Decision:** one error shape everywhere: 400 for validation (per-field details), 404 not found, 429 rate limited, 502 data source failure, 500 unexpected (no stack trace leaked). Produced by a single Express error-handling middleware.

### Q20. Should listings be paginated?
- **Options:** no pagination, recorded as an assumption / limit and offset now
- **Decision:** no pagination, since there are only about 20 products. Recorded in DECISIONS.md. The list endpoints are designed so limit/cursor parameters can be added later without breaking anything.

---

## Summary

| # | Topic | Decision |
|---|---|---|
| 1 | Repo location | `~/Desktop/product-catalogue` |
| 2 | Stack | React + TS (web) · Node + TS (API) |
| 3 | Home top rated | Curated ID list in backend config |
| 4 | Email | SMTP adapter → Mailpit (switchable to SES) |
| 5 | Repo layout | npm workspaces: apps/web, apps/api, packages/shared |
| 6 | API framework | Express + zod |
| 7 | Web tooling | Vite + React Router + plain fetch hooks |
| 8 | Category top rated | Curated per category, then the rest |
| 9 | Search | Server-side, case-insensitive, title + description + category |
| 10 | Enquiry | Name, email, phone (optional), message (optional); email only; rate limit + honeypot |
| 11 | Data source | ProductSource interface + Fake Store adapter + TTL cache + timeout |
| 12 | Testing | Vitest: unit + supertest integration + React Testing Library |
| 13 | Styling | CSS Modules + CSS-variable design tokens |
| 14 | Runtime | docker compose: nginx web + api + mailpit |
| 15 | Categories nav | `GET /api/categories`, header links |
| 16 | Git | Public GitHub repo, `feat/product-catalogue`, one commit per ticket |
| 17 | Featured config | `featured.json`, checked at startup, unknown IDs skipped |
| 18 | Enquire UX | Inline form, then "Thank you" message |
| 19 | API errors | Uniform `{error:{code,message,details?}}` |
| 20 | Pagination | None (about 20 products); recorded as an assumption |
