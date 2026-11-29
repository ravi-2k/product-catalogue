# 01: Walking skeleton

**What to build:** A reviewer can copy the example env file, run `docker compose up`, and see an empty storefront shell (header with the brand/home link, an empty home page, a Not-found page for unknown URLs). The API reports healthy, and the Mailpit inbox is reachable. Developers get one command each to run all tests and to start dev mode. This sets up the boundaries every later ticket builds on: the **shared** package, the API **app factory** with its dependencies passed in, the uniform error handling, and the design tokens. See `docs/SPEC.md` → Implementation Decisions.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Git repo initialised. `main` has a docs-only first commit (brainstorm log + PDF, SPEC, tickets; the brief PDF is deliberately not committed, since the repo is public). Work continues on `feat/product-catalogue`. `.gitignore` covers node_modules, build output, `.env` and `.DS_Store`. The ticket files are committed (they're linked from AI_USAGE.md as evidence of the plan).
- [x] npm workspaces monorepo with three packages: web, api, shared. TypeScript strict mode everywhere, and the shared package is used by both web and api.
- [x] A CLAUDE.md agent-instruction file is committed. It describes the architecture boundaries, the glossary, the test seams and the TDD workflow.
- [x] API config is read from env and checked with zod at startup. Invalid config stops the API with a readable message. `.env.example` has working local defaults and no secrets.
- [x] The API app factory takes its dependencies and returns the Express app. A separate entry point wires up the real adapters and starts listening.
- [x] `GET /api/health` returns 200 `{ status: "ok" }`.
- [x] The error-handling middleware returns `{ error: { code, message, details? } }`. An unknown API route returns 404 `NOT_FOUND`. An unexpected error returns 500 `INTERNAL_ERROR` without leaking a stack trace or the internal message. Security headers and a JSON body-size limit are in place, and trust-proxy is enabled.
- [x] Web: Vite + React + React Router shell with a header (the category links and search come later), a home route and a Not-found route. The design-tokens stylesheet defines colours, spacing, typography, radii and shadows. The shell's CSS Modules use only those variables.
- [ ] ~~The web API client module reads relative `/api` URLs and turns the standard error body into a typed error.~~ **Moved to 02**, where its first real consumer (the home page) tests it. Building it here would have been untested, speculative code.
- [x] Vitest runs across all workspaces from one root command. An API test calls the app factory over HTTP with supertest (health, unknown route, malformed JSON → 400, security headers). **The 500 shape test moved to 02:** no route can throw yet, and adding a test-only route to the production app was rejected. A web test renders the app at a route with MSW (shell renders, unknown URL shows Not found).
- [x] docker compose runs three services:
  - **web:** multi-stage build, served by nginx, which forwards `/api` to the api service
  - **api:** multi-stage build, non-root user, container health check on `/api/health`
  - **mailpit:** SMTP server plus inbox UI
  The web app, the API (via web) and the Mailpit inbox are each reachable on a local port.
- [x] `npm run dev` starts the API and the Vite dev server, with Vite forwarding `/api` to the API.
