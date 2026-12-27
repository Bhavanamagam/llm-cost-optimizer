# Tests

**43 automated tests** in 7 files, run with Vitest. They also run on every push to `main` in GitHub Actions, together with lint and the type check (`.github/workflows/ci.yml`).

## How to run

```bash
npm install
npx vitest run          # all tests
npx vitest run src/lib/engine.test.ts   # one file
npm run lint
npx tsc --noEmit
```

## Cost engine (9 tests): `src/lib/engine.test.ts`

| Test | What it covers |
|---|---|
| computes current monthly cost from per-token prices | The base arithmetic: requests times tokens times price per 1M tokens. |
| downgrades to the cheapest model that meets 'good enough' | The downgrade lever respects the quality tier. |
| never downgrades below frontier when quality must stay frontier | A "must stay frontier" workload is not moved to a weaker model. |
| prices a cached prefix at cache-read rates | Prompt caching only discounts the repeated share of the prompt. |
| applies batch pricing to the batchable share only | The batch discount touches only the share that can wait. |
| applies the flat 20% committed discount last | The committed discount is applied on what is left after the other levers. |
| **does not double-count levers (caching is priced on the NEW model)** | The savings of all five levers add up exactly to current minus optimised, and caching is priced on the model chosen after downgrading. |
| sums several lines and reports annual savings | Several workloads add up, and annual equals monthly times 12. |
| is honest about small and large savings | Under $50 a month is "efficient", over $1,000 a month is the Meterline band. |

## Provider rule (3 tests): `src/lib/provider.test.ts`

| Test | What it covers |
|---|---|
| never recommends or routes to a model from another provider | The default analysis stays with the current provider for every quality setting. |
| never saves more than looking across all providers, and the savings still add up | The same-provider result is never better than the all-provider result, and lever savings still sum to the total. |
| gives a believable result for a frontier-only workload | A "must stay frontier" workload keeps a large share of its cost (no 99% claims). |

## Validating AI output (8 tests) and abuse protection (2 tests): `src/lib/intake.test.ts`

| Test | What it covers |
|---|---|
| accepts a well-formed answer and keeps the AI's guesses | A good AI answer becomes form lines, and the guessed fields are remembered. |
| accepts an answer wrapped in a code fence | Models often add three backticks around JSON. |
| rejects text that is not JSON | A chatty answer gives a clean failure, not a crash. |
| rejects the wrong shape | JSON that is not the expected structure is refused. |
| replaces an unknown model with the default and marks it as guessed | An invented model name cannot reach the engine. |
| drops lines with no usable request volume | A line with no usable request volume is removed. If nothing usable is left, the result is empty and the manual form takes over. |
| rejects absurd numbers and clamps shares | Huge numbers are refused, and a share above 1 is clamped to 1. |
| limits the number of lines | At most 8 lines are kept. |
| limits calls per key and recovers after the window | The per-IP rate limiter blocks and then recovers. |
| daily cap stops spending and resets the next day | The daily AI cap stops calls and resets. |

## Price table (3 tests): `src/lib/prices.test.ts`

| Test | What it covers |
|---|---|
| has at least six providers | The table covers enough providers. |
| every model has an official https source and a valid date | Every price points to an official page and a real check date. |
| every model id is unique and has tiers | No duplicate models, and every model has quality tiers. |

## Form helpers (6 tests): `src/lib/workload.test.ts`

| Test | What it covers |
|---|---|
| toNumber rejects bad and negative values | Safe number parsing. |
| loadLines survives broken or missing saved data | Broken saved data never crashes the page. |
| sanitizeLine drops unknown models and clamps shares | Cleaning of saved or AI supplied lines. |
| a saved line round-trips through JSON (form survives reload) | The form survives a reload. |
| validateLine flags empty usage | Zero requests or tokens are flagged. |
| formatUsd formats money | Money display. |

## Shared reports (6 tests): `src/lib/report.test.ts`

| Test | What it covers |
|---|---|
| makes ids of the right length that pass validation and do not repeat | Random report ids. |
| rejects ids that are the wrong shape | Ids that could break a database query are refused. |
| accepts good lines, renames the ids and drops unknown fields such as an email | A report can never carry personal data. |
| rejects anything that is not a sensible list of valid lines | Bad, empty, too many or absurd lines are refused. |
| recomputes the totals so that savings equal current minus optimised | The server recomputes totals and never trusts the browser. |
| says 'already efficient' for savings under $50 a month | The honesty rule also applies to the link preview. |

## Email capture (6 tests): `src/lib/lead.test.ts`

| Test | What it covers |
|---|---|
| accepts a valid email, trims it and lowercases it | Normal emails are cleaned. |
| rejects emails that are not emails | Empty, no `@`, spaces, double dots and very long addresses are refused. |
| rejects a missing or malformed report id | An email can only be attached to a valid report id. |
| silently flags a bot that fills the hidden field | The hidden form field catches simple bots. |
| cleans optional fields: trims, limits length, drops control characters | Company and role cannot carry junk or huge text. |
| keeps only known spend bands, and wants a call only when exactly true | Only the allowed choices are stored. |

## Not covered

There are no browser end-to-end tests. The screens, the API routes and the database calls were checked by hand and by `npm run build`.