# 07: Submission docs & PR

**What to build:** A reviewer cloning the repo can understand, run and evaluate the submission without asking questions. They can set up and run it in under 10 minutes from the README, read the reasoning behind every decision, see how AI was directed and corrected, and review an open PR into `main` whose description explains the work.

**Blocked by:** 02, 03, 04, 05, 06

**Status:** in progress (docs drafted; time spent, push and PR pending)

- [ ] README:
  - the chosen client and backend, and why
  - prerequisites, plus setup in one or two commands (`cp .env.example .env && docker compose up`)
  - URLs for the web app, the API health check and the Mailpit inbox
  - how to run the tests and dev mode
  - how to change the featured selection
  - every env setting explained
- [ ] DECISIONS.md:
  - the assumptions where the criteria were unclear: "top rated" means owner-curated; featured lists per category; USD; no pagination; how search matches; the email is the record; a single sales inbox
  - anything dropped or simplified, and why
  - how the design supports growth (product source, email sender, design tokens, shared types, the app factory, AWS-ready containers)
  - what to do next with another day
- [ ] AI_USAGE.md:
  - the tools and models used
  - the agent instruction files (CLAUDE.md)
  - the plan/spec, linking the brainstorm log/PDF, SPEC.md and the tickets
  - 3–5 key prompts or moments
  - where the AI got things wrong and how it was caught, including the recommendations overridden during grilling
- [ ] The actual time spent, split roughly across planning, building, testing and reviewing.
- [ ] A clean-clone check: following only the README, the app runs, all 5 acceptance criteria can be demonstrated by hand (including the email arriving in Mailpit), and the full test suite passes.
- [ ] Pushed to a public GitHub repo. The spec is posted as an issue labelled `ready-for-agent`. The PR from `feat/product-catalogue` into `main` is opened and left open. Its description covers the summary, the architecture and its boundaries, how each acceptance criterion maps to its tests, the assumptions, the cuts, and how to verify it.
