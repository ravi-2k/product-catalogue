# CLAUDE.md: agent instructions for this repo

Product catalogue PoC: a React web app plus a Node API. Customers browse featured products, categories and search results, view a product, and send an enquiry that emails the sales inbox.
**The PoC is the foundation of the real product, not a throwaway.** The product data source, the look and feel, and the email provider will all be replaced, so keep those boundaries clean.

- Spec: `docs/SPEC.md`. Tickets: `.scratch/product-catalogue/issues/`. Brainstorm decisions: `docs/brainstorm/grilling-log.md`.
- Work one ticket at a time, on branch `feat/product-catalogue`, one commit per ticket.

## Layout
- `packages/shared`: zod schemas and types shared by web and api (Product, Category, enquiry input, API error body). It's the contract between web and api, so change it deliberately.
- `apps/api`: Express + zod.
  - `createApp(deps)` builds the app from its dependencies and never reads env or opens sockets.
  - `server.ts` is the composition root: it reads config and wires the real adapters.
- `apps/web`: Vite + React + React Router, with plain fetch hooks (no data-fetching library). CSS Modules plus design tokens.

## Architecture rules
- **Only the product source adapter knows the data source** (Fake Store's URLs and response shapes). Everything else uses our domain types through the product source interface.
- **Only the email sender adapter knows the email transport** (SMTP).
- **Route handlers stay thin.** They validate input with the shared schemas, call a service (catalogue or enquiry), and return the result.
- **Errors:** throw `AppError(code, message, details?)` for anything a client may see. The single error middleware turns errors into `{ error: { code, message, details? } }`. Never leak stack traces or internal messages.
- **Web:** only the API client module knows `/api` URLs. The browser never calls Fake Store.
- **Styling:** components reference design-token CSS variables (`apps/web/src/styles/tokens.css`) only. No hard-coded colours, spacing or fonts.
- No secrets in the repo. Add any new setting to the config schema and to `.env.example` with a safe local default.

## Glossary (use these words in code, tests and docs)
- **Product**, **Category** (slug + name)
- **Featured / Top rated:** products the owner hand-picks, not calculated from review scores
- **Featured selection:** the owner's config listing those products
- **Enquiry**, **Sales inbox**
- **Product source**, **Email sender**

## Testing: TDD at the agreed seams only
Red → green, one test at a time. Test behaviour through public boundaries. Fake only external systems, never our own modules.
1. **API:** `createApp(deps)` with fakes for the product source, email sender and logger, over HTTP with supertest (`apps/api/test`).
2. **Web:** the whole `<App/>` rendered at a URL, with the network faked by MSW (`apps/web/test`). Unhandled requests fail the test.
3. **Fake Store adapter:** recorded payloads, with `fetch` stubbed.

Don't add tests at other seams without agreeing them first. Expected values must be independent literals, never recomputed the way the code computes them.

## Commands
- `npm test`: all tests (Vitest projects: api, web)
- `npm run typecheck`, `npm run build`
- `npm run dev`: API on :3000 plus Vite on :5173 (forwards `/api`)
- `cp .env.example .env && docker compose up --build`: the full stack (web :8080, Mailpit :8025)

## Gotchas (newer library versions than you may know)
- **MSW 3:** the unhandled-request option is `onUnhandledFrame`, not `onUnhandledRequest`.
- **npm 11** blocks install scripts unless they're allowed in `allowScripts` (esbuild and fsevents are approved in the root `package.json`).
- **Express 5:** async handler errors propagate to the error middleware automatically.
