# AI usage: working notes

A running log kept during the build. `AI_USAGE.md` is written from it in ticket 07.

## Workflow
1. **Brainstorm.** The `grilling` skill ran 20 questions over 4 rounds. Claude recommended an answer for each; the developer picked one or wrote their own. Result: `docs/brainstorm/grilling-log.{md,pdf}`.
2. **Spec.** `/to-spec` produced `docs/SPEC.md`. The test seams were agreed before writing it.
3. **Tickets.** `/to-tickets` produced 7 vertical-slice tickets (`.scratch/product-catalogue/issues/`), with blocking edges reviewed and approved.
4. **Build.** `/tdd` per ticket: red → green at the agreed seams only.

## Developer overrides of AI recommendations
- Q6: picked **Express** over the recommended Fastify (familiarity, easier to defend in the live session).
- Q7: picked **plain fetch hooks** over the recommended TanStack Query (fewer dependencies).

## Where the AI got it wrong and how it was caught
- **Ticket 01: MSW 3 option rename.** Claude wrote `server.listen({ onUnhandledRequest: "error" })`, which is the MSW 1/2 API. Under MSW 3 the option is `onUnhandledFrame`. The unknown key was silently ignored, so unmocked requests would only *warn*, not fail tests: the safety net was off. **Caught by** `tsc --noEmit` (the tests were all green). Claude then confirmed the fix with a throwaway test making an unmocked request. Added to CLAUDE.md's gotchas.
- **Ticket 01: typo in the composition root.** Claude wrote `app.listen(config.port ?? config.PORT)` (`config.port` doesn't exist) and an untyped `let config;`. Caught while re-reading the file before running it, and fixed.
- **Ticket writing: conflicting tickets.** Ticket 01 originally put `.scratch` in `.gitignore`, while ticket 07 links to the ticket files from AI_USAGE.md. Caught during the ticket review; the tickets are now committed.
- **Ticket 02: TDD slips, owned and checked.** Twice Claude wrote more than the minimum code for the current test: the adapter's category/find-by-id logic, and the web loading/error/retry states. So those tests passed on their first run instead of failing first. They were kept, but checked by **mutation**: deliberately breaking retry and the error-message parsing made the error test fail, then the code was restored. The 500 `INTERNAL_ERROR` test also passed immediately; it locks in behaviour built in ticket 01 that couldn't be tested until a route could fail.
- **Ticket 02: unclear startup failure.** A missing featured-selection file crashed the API with a bare `ENOENT`. This was found by hand while checking fail-fast startup, and replaced with "Could not read the featured selection file at … Check FEATURED_SELECTION_PATH."
- **Ticket 02: process handling slip.** While checking startup failures, Claude's `pkill -f server.ts` matched its own shell command (whose command line contains `server.ts`) and killed it. The leftover servers were found with `ps`, and later checks used process IDs instead.
- **Ticket 06: a type that wouldn't compile.** For the enquiry request body, Claude first wrote a convoluted type (`z.input<typeof …>` applied to a type alias), which can't compile. Caught on review straight after writing it, and replaced with a plain `EnquiryFormValues` interface.
- **Ticket 06: dev-mode email gap.** compose published Mailpit's inbox port (8025) but not its SMTP port (1025), so `npm run dev` (API on the host) couldn't send enquiries. Caught while writing the `.env.example` comments; fixed, and checked with a real send from a host-run API.
- **After ticket 06: nginx 502 after the API container was recreated. Found by the developer while testing by hand.** Claude's nginx config used `proxy_pass http://api:3000`, which resolves `api` once at nginx startup and caches the IP. Changing `.env` recreated the api container with a new IP, so every `/api` request returned 502 even though the API was healthy. Diagnosed from the nginx error log (`connect() failed … upstream: 172.19.0.3` while the API was on `.2`). Fixed by resolving at request time through Docker's DNS (`resolver 127.0.0.11` + a variable in `proxy_pass`). Checked by forcing the API onto a different IP (`.2` → `.5`) with no nginx restart. This would also have bitten on AWS, where task IPs change on every deploy. **Lesson:** Claude's own checks always recreated web and api together, so they never exercised "restart just the API".
- **UI polish round: Claude's first bento layout was wrong.** The hero card's image set its own height, which stretched the whole grid and pushed the hero title below the fold. Caught by Claude reviewing its own screenshot before showing it, and fixed by letting the hero image fill the grid cell instead of sizing it.
- **UI polish round: phone header overflow.** At 390px the search field ran off-screen (a grid item's default `min-width: auto`). Not visible in desktop screenshots; caught by a scripted mobile check (Puppeteer driving the local Chrome, which also tested the interactive states: the search hint popover and dismissal, the enquiry validation and the spinner). Fixed, and confirmed with a `scrollWidth > innerWidth` check at 390 and 768px.

## Judgement calls worth mentioning
- The challenge brief PDF is **not** committed (it's the company's take-home document and the repo is public).
- The commit author is set per repo with a GitHub noreply email, keeping a personal email out of public history.
- Only two packages are allowed to run npm install scripts (esbuild, fsevents) under npm 11's `allowScripts`. Everything else stays blocked.
- The 500 / `INTERNAL_ERROR` path isn't tested in ticket 01, because no route can throw yet. It gets tested in ticket 02 through a failing fake product source, instead of adding a test-only route to the production app.
- **Caching is tested through the API seam** (the factory takes `productCacheTtlMs` and wraps the source), not as a separate unit, so no new test seam was needed. Failures are never cached, and concurrent cache misses share one request.
- **The featured selection is validated by `createApp`** (raw config in, typed out), so "malformed config stops startup" is tested at the agreed API seam.
- **The Fake Store payload is validated with zod at the adapter boundary.** An upstream format change becomes a clean 502 rather than broken UI.
- **Ticket 04: earlier tests were too broad.** Adding category links to the header broke 3 earlier web tests that counted *all* list items and links on the page. Instead of updating the counts, the tests were scoped to the area they're about (the featured region, the product article), so they stay correct as the header grows.
- **Ticket 04: an edge case found while writing the tests.** A featured id configured for a category but belonging to a *different* category is ignored and logged, so a "top rated in Jewelery" list can't show a hard drive.
- **Ticket 05: one search-term schema shared by both sides.** The search box and `GET /api/products?q=` validate with the same zod schema (trimmed, 1–100 characters), so the client hint and the API's 400 can't disagree. A blank search never reaches the network (asserted in the web test).
- **Ticket 06: rate limit can't be bypassed by spoofing.** Checked live: different fake `X-Forwarded-For` headers still hit 429. nginx appends the real client IP and Express trusts exactly one proxy hop, so it reads that IP.
- **Ticket 06: the honeypot answers like a real submission** (201, no email), so bots learn nothing. The real SMTP send is checked by hand through Mailpit (as agreed in the spec), not with an automated test.
- **UI polish round, design direction chosen with the developer:** the developer rejected both a plain vertical grid and horizontal cards. Claude proposed four options with previews (bento + framed cards, framed cards everywhere, overlay gallery, masonry); the developer picked bento + framed cards. The alignment problem was in the implementation (images setting their own heights), not in vertical cards as such: identical image frames, a fixed 2-line title slot and a bottom-pinned price fix it.
- **The look stays brand-swappable:** all colour, type, spacing, radius and motion values are still only in `tokens.css`. The font is self-hosted via npm (works offline in Docker, no third-party font CDN).
- The web API client module was moved from ticket 01 to ticket 02, where its first real consumer (the home page) tests it. Building it in 01 would have been speculative, untested code.
