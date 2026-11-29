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

## Judgement calls worth mentioning
- The challenge brief PDF is **not** committed (it's the company's take-home document and the repo is public).
- The commit author is set per repo with a GitHub noreply email, keeping a personal email out of public history.
- Only two packages are allowed to run npm install scripts (esbuild, fsevents) under npm 11's `allowScripts`. Everything else stays blocked.
- The 500 / `INTERNAL_ERROR` path isn't tested in ticket 01, because no route can throw yet. It gets tested in ticket 02 through a failing fake product source, instead of adding a test-only route to the production app.
- The web API client module was moved from ticket 01 to ticket 02, where its first real consumer (the home page) tests it. Building it in 01 would have been speculative, untested code.
