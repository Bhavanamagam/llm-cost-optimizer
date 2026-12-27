# Architecture

## System diagram

```mermaid
flowchart LR
  U[Visitor's browser] -->|plain-English text| I[POST /api/intake]
  I -->|rate limit, length cap, 12s timeout| G[Gemini API]
  G -->|JSON text| I
  I -->|validate every field| P[parseIntake]
  P -->|fields marked as guessed, or fallback| U
  U -->|edited form lines| E[Cost engine in the browser]
  E -->|numbers| R[Results screen]
  R -->|Create a link| S[POST /api/report]
  S -->|validate, recompute totals| D[(Supabase Postgres)]
  D -->|report id| S
  S -->|link| U
  V[Anyone opening /report/id] --> RP[Report page, server rendered]
  RP -->|read by id| D
  RP --> O[/api/og/id preview image/]
```

## Data flow from plain English to the final report

1. **Input.** The visitor types up to 1,000 characters. The browser sends it to `/api/intake`.
2. **Intake route.** It checks the per-IP rate limit and the daily cap, then calls the Gemini API with a fixed system prompt (see PROMPTS.md), temperature 0, JSON output and a 12 second timeout. The API key lives only on the server.
3. **Validation.** `parseIntake` removes code fences, parses the JSON, and checks every field. Unknown models fall back to a default and are marked as guessed. Lines with no usable request volume are dropped. Absurd numbers are rejected and shares are clamped to 0 to 1. At most 8 lines are kept. If nothing usable is left, the route answers with a fallback message and the manual form stays in charge.
4. **Form.** The visitor sees the filled form, with a note on every guessed field, and edits anything. The form is saved in the browser's local storage so it survives a reload.
5. **Cost engine.** Pure TypeScript with no network and no AI. Each workload goes through five levers in a fixed order: cheaper model, routing easy requests, caching, batch, committed discount. Each lever's saving is "cost before minus cost after", so the savings always add up to current minus optimised and nothing is counted twice. The default analysis stays within the current provider. A second analysis across all providers feeds the "willing to change provider" box.
6. **Report.** "Create a link" posts only the form lines. The server validates them again, recomputes the totals, gives the report a random 10 character id, and stores the lines in Postgres. No email, company or name is stored with it.
   **Saving by email** comes after the results. The form posts to `/api/lead`, which checks the email, the optional company, role and spend range, a hidden bot trap field, and that the report really exists. It stores them in a separate `leads` table next to the report id, with at most 3 saves a minute per IP and 200 a day in total. The public report page never reads that table. If the savings are above $1,000 a month, the form also offers a call with Meterline.
7. **Public page.** `/report/[id]` reads the lines by id, runs the engine again, and renders the same results component. `/api/og/[id]` draws the 1200 by 630 preview image with the headline saving.

## Why this stack

- **Next.js (App Router) with TypeScript and Tailwind.** One repository gives the pages, the API routes and server rendering, which the shared report page needs so that link previews have real metadata. TypeScript catches shape mistakes in the many data conversions.
- **Vercel.** The simplest deployment for Next.js, with preview URLs and environment variables.
- **Supabase (Postgres).** A real database with Row Level Security and a free tier. It is called over its plain web API, so there is no extra library to maintain.
- **Gemini API for intake.** One small, cheap model is enough to turn a sentence into JSON. It is only used in one place.
- **Vitest and GitHub Actions.** Fast tests, run on every push together with lint and the type check.

## How LLM cost and latency are kept bounded

- The AI is used in **one** route and nowhere in the math.
- Input is capped at 1,000 characters, so the cost of one call has a ceiling.
- A small model, temperature 0, JSON-only output and a 12 second timeout.
- 5 calls per minute per IP and 300 calls per day in total. When the cap is reached, the manual form still works.
- Output is validated and truncated to 8 lines, so a bad answer cannot grow without limit.
- Estimate at list prices (see PRICING_SOURCES.md): a call of about 700 input tokens and 250 output tokens on a small model priced at $0.30 and $2.50 per 1M tokens costs roughly $0.0008. The 300 call daily cap therefore limits AI spend to about $0.25 a day. These token counts are estimates, not measurements.

## Known limits

- Rate limits live in memory. On serverless hosting every instance has its own memory, so a determined person could exceed them. Fine for this stage, not for abuse at scale.
- Quality tiers are by model size, with sources in MODEL_TIERS.md. They are a judgement and cannot replace testing on the user's own prompts. The page says so when a saving is very large.

## What I would change for 10,000 reports a day

10,000 reports a day is about 0.12 a second on average, with peaks of maybe 5 a second after a launch. The database and the engine handle that easily. What breaks first is protection and cost:

1. Move the rate limits and the daily cap to a shared store (Redis or Upstash) so they hold across all instances, and put a bot filter or CAPTCHA in front of the AI route.
2. Cache the preview images and public reports at the CDN, since a report never changes after it is saved.
3. Put the report writes behind a queue or batch inserts, and add database indexes and a retention rule (delete reports after, say, 12 months).
4. Track AI spend per day with an alert, and add a second cheap model as a fallback when the first is down or slow.
5. Add error tracking and basic analytics so that failures and drop-off are visible.