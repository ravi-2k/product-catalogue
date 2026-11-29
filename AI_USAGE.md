# AI usage

How AI was used to plan and build this, where its output was overridden or wrong, and how that was caught.
The raw log kept during the build is in [docs/ai-usage-notes.md](docs/ai-usage-notes.md).

## Tools and models

| Tool | Used for |
|---|---|
| **Claude Code** (CLI, macOS) running **Claude Opus 5.5** (`claude-opus-5-5`) | Planning, all code, tests, docs, and running and checking the app |
| Skills from [`mattpocock/skills`](https://github.com/mattpocock/skills): `grilling` / `grill-me`, `to-spec`, `to-tickets`, `tdd`, `codebase-design` | A structured workflow: brainstorm → spec → tickets → test-first build |
| `frontend-design` skill | Design direction for the UI polish round |
| Headless Chrome + Puppeteer (in a scratch folder, not in the repo) | Screenshots and scripted clicks to review the UI visually: phone widths, the search hint, the enquiry form, loading states |

## Agent instruction files

- [`CLAUDE.md`](CLAUDE.md) (committed) tells any agent working in the repo:
  - the architecture rules (which module may know what)
  - the domain glossary
  - the three agreed test seams and the TDD rules
  - the commands
  - known gotchas with newer library versions

  It was written in ticket 01 and updated as gotchas were found.

## Plan and spec

The work followed a fixed pipeline, and every artefact is committed:

1. **Brainstorm ("grilling"):** 20 design questions over 4 rounds, each asked only once the decisions it depended on were settled. For every question the AI gave its recommended answer as a selectable option and the developer chose or wrote their own. Result: [docs/brainstorm/grilling-log.md](docs/brainstorm/grilling-log.md) and [.pdf](docs/brainstorm/grilling-log.pdf).
2. **Spec:** [docs/SPEC.md](docs/SPEC.md), with a glossary, 68 user stories, the API contract and testing decisions. The **test seams were agreed with the developer before the spec was written.**
3. **Tickets:** 7 vertical slices, each covering one acceptance criterion end to end with its own API and UI tests ([.scratch/product-catalogue/issues/](.scratch/product-catalogue/issues/)). The developer approved the breakdown and its dependencies first.
4. **Build:** one ticket at a time with `tdd` (write a failing test, then the smallest code to pass it), **one commit per ticket**, each ticket checked against the running Docker stack before it was committed.
5. **Manual review by the developer**, then fixes and a UI polish round driven by their feedback.

## Key prompts and moments that shaped the solution

1. **Making the AI commit to answers instead of asking open questions.**
   > "for each questions asked, always provide your best answer as well, and provide an option to select your answer … or else provide an option to write my answer. Also, record all these questions and answers … convert them into a pdf"

   Every ambiguity became an explicit, recorded decision with alternatives, which became the assumptions in DECISIONS.md.

2. **Overriding two of the AI's 20 recommendations.** The AI recommended **Fastify** and **TanStack Query**. The developer chose **Express** (familiar, easier to defend live) and **plain fetch hooks** (fewer dependencies). The AI then designed around those choices, for example by making a single Express error-handling middleware the one place errors are shaped.

3. **Agreeing the test seams before any test existed.** Tests may only touch three boundaries: the API app factory over HTTP, the whole web app with the network faked, and the Fake Store adapter with recorded data. This kept the tests about behaviour, not implementation, and made "can the data source / email provider be swapped?" directly testable.

4. **Manual testing that the AI's own checks missed.**
   > "http://localhost:8080/api/health is giving 502 Bad gateway"

   and

   > "on entering invalid search text … it shows the error message below the search box, but it stays there forever …"

   Both were real bugs (see below), and each fix was written test-first.

5. **Pushing back on the design.**
   > "If we are going with the vertical card design, it creates alignment issues and horizontally, it would look a bit odd. Suggest some other designs"

   The AI explained that the misalignment came from images setting their own height, not from vertical cards, and offered four designs with previews. The developer picked the **bento home + framed cards** now in the app.

## Where the AI got it wrong, and how it was caught

| What went wrong | How it was caught | Fix |
|---|---|---|
| **The test safety net was silently off.** The AI used MSW's old option name (`onUnhandledRequest`). MSW 3 renamed it, so unmocked network calls only *warned* instead of failing tests, while every test still passed. | `tsc --noEmit`. The tests didn't catch it, which is the point. | Renamed. A throwaway test proved unmocked requests now fail. Added to CLAUDE.md's gotchas. |
| **nginx returned 502 after the API container was recreated.** nginx resolved `api` to an IP once at startup; recreating the API gave it a new IP. | **The developer**, testing by hand. The AI's own checks always restarted nginx and the API together. | nginx now resolves through Docker's DNS on each request. Checked by forcing the API onto a new IP without restarting nginx. Would also have broken on AWS, where IPs change every deploy. |
| **The empty-search hint never went away.** | **The developer**, testing by hand. | Tests first (Enter path and button path), then: the hint clears when focus leaves the search form, and focus returns to the box on an empty submit. |
| **The first bento layout stretched the whole grid**, pushing the hero title below the fold. | The AI reviewing its own screenshot before showing it. | The hero image fills the grid cell instead of setting its own height. |
| **The search field overflowed on phones** (cut-off button at 390px). | A scripted mobile check (`scrollWidth > innerWidth`). Desktop screenshots looked fine. | A grid sizing fix plus a full-width search row on phones. Re-checked at 390 and 768px. |
| **Dev mode couldn't send email:** compose didn't publish Mailpit's SMTP port to the host. | The AI, while documenting `.env.example`. | Port published, then checked with a real send from an API running on the host. |
| **The AI sometimes wrote more code than the current test needed**, so a few tests passed the first time they ran instead of failing first. | Self-review against TDD rules. | Kept the tests, but proved they can fail by deliberately breaking the code (mutation check), then restoring it. |
| A request type that couldn't compile, a typo in the startup code (`config.port`), a missing featured file giving only a bare `ENOENT` error, conflicting ticket instructions about `.gitignore`. | Review and typecheck before running, and manual fail-fast checks. | Fixed. The file error now names the file and the setting to check. |

### How AI output was reviewed in general
- **Tests first** at the agreed seams. Expected values are hand-written literals, never recomputed the way the code computes them.
- **`tsc --noEmit` on every change.** It caught things the tests couldn't.
- **Mutation checks** for tests written after the code: break the behaviour, see the test fail, restore.
- **Every ticket checked against the real stack:** `docker compose up`, curl against the API through nginx, a real email read back from Mailpit's API, and screenshots in headless Chrome. That includes security behaviour: honeypot submissions send nothing, and the rate limit holds against spoofed `X-Forwarded-For`.
- **Library APIs verified from the installed type definitions**, not from memory. Several dependencies (MSW 3, React Router 8, Vitest 5, TypeScript 7) are newer than the model's familiarity, and that is exactly where the MSW mistake happened.
- **Judgement calls kept with the developer:** the stack, the design direction, the git identity in a public repo, not committing the challenge brief PDF, and which npm packages may run install scripts (only esbuild and fsevents).

## Time spent

**About 3h 45m in total**: over the 2–3 hour time-box by roughly 45 minutes. Most of the overrun went into reviewing: hands-on testing found two real bugs, and a UI polish round followed.

| Phase | Time | What |
|---|---|---|
| Planning | ~1h 15m | Reading the brief, setting up skills, grilling (20 decisions), spec, ticket breakdown |
| Building | ~30m | Directing the test-first build of tickets 01–06 (the AI wrote the code; each ticket checked against the running stack) |
| Testing | ~30m | Hands-on testing of every criterion in the browser and Mailpit: found the nginx 502 and the search-hint bug |
| Reviewing | ~1h 30m | Reviewing code and docs, the design discussion and UI polish round, 9 UX follow-ups, final docs and PR |
| **Total** | **~3h 45m** | |
