# Build Log

## Day 1 — 2026-12-21
**Hours worked:** 2
**Shipped today:** Created the GitHub repo and started the build log.
**Learned:** I read the full brief and planned the 6 days.
**Stuck on:** Nothing yet.
**Tomorrow:** Set up the Next.js app and build the cost engine.


## Day 2 — 2026-12-22
**Hours worked:** 4
**Shipped today:** Core TypeScript types (src/lib/types.ts), the cost engine with 5 savings levers (src/lib/engine.ts), and 9 unit tests (src/lib/engine.test.ts).
**Learned:** The order of the levers matters. If caching is priced on the old model instead of the new one, savings get double-counted. Also learned that typing a slash in the GitHub filename creates folders.
**Stuck on:** I created a duplicate folder path (src/lib/src/lib) by mistake and fixed it by moving the file.
**Tomorrow:** Set up the Next.js app locally, run the tests, and build the price table with official sources.

## Day 3 — 2026-12-23
**Hours worked:** 4
**Shipped today:** Finished the cost engine and its 9 unit tests (committed in the early hours). Started customer outreach: messaged a senior and sent a LinkedIn request.
**Learned:** What an LLM API is and how tokens are priced (input vs output tokens). Also learned that many teams build their own cost trackers instead of using a tool.
**Stuck on:** LinkedIn blocked direct messages to non-connections (premium only), so I switched to connection requests and asking people I know.
**Tomorrow:** Set up the Next.js app locally, install Vitest and run the tests, then build the price table.

## Day 4 — 2026-12-24
**Hours worked:** 6
**Shipped today:** Set up the Next.js app locally (TypeScript, Tailwind) from a fresh clone of the repo. Installed Vitest and ran all 9 engine tests successfully.
**Learned:** How npm peer dependency conflicts work (Vitest needed a newer @types/node), and that create-next-app creates its own .git folder that must not be copied into an existing repo.
**Stuck on:** Peer dependency conflict while installing Vitest, fixed by upgrading @types/node to version 22. Also had an old local folder with the same name, so I renamed it.
**Tomorrow:** Build the price table with official sources and the workload form.

Day 5 — 2026-12-25

Hours worked: 8
Shipped today: Built the model price table: 17 models from 6 providers, each with an official pricing link. Wrote the quality tiers by model size, PRICING_SOURCES.md and a draft of MODEL_TIERS.md, plus tests for the price table. Wrote the Day 3 and Day 4 log entries. Interviewed people about how they pay for LLM APIs and learned that many only use free tiers.
Learned: Official pricing pages differ a lot in layout, and some do not show a price at all (Groq had no public price, so I used Together AI for open-weight models). DeepSeek has no mid-tier model.
Stuck on: Finding people who really pay for LLM APIs. Most people I messaged use free tiers or did not answer.
Tomorrow: Workload form, results page, GitHub Actions, and the first Vercel deployment.

Day 6 — 2026-12-26

Hours worked: 9 approx
Shipped today: Workload form that survives a reload, results page, GitHub Actions (lint, type check, tests), live deployment on Vercel, a fix so the page heading is rendered on the server, the AI intake with validation, rate limits and a manual fallback, and the shareable report page with a link preview image stored in Supabase. 37 tests.
Learned: A secret that "does not work" is often a typing mistake: I had typed the first letters of my API key myself in front of the pasted key. Check a secret's length and prefix before blaming the code. Also, the type-check on GitHub failed because a Next.js helper type is only generated when the dev server runs, so CI needs a step that generates it.
Stuck on: The AI helper failing with "API key not valid" for a long time. Also pasted code into the wrong file once.
Tomorrow: Fix the unrealistic savings numbers, email capture, and all the documents.

Day 7 — 2026-12-27

Hours worked: 12 approx
Shipped today: Changed recommendations to stay within the current provider after seeing a 99% saving that I did not believe. Wrote README, ARCHITECTURE, TESTS, GTM, UNIT_ECONOMICS, LANDING_COPY, METRICS, RETRO, and the customer conversation notes. (Edit this list to match what you really finished.)
**Learned:** A savings number that looks too good, like a 99% drop, is a warning sign, not a win. My first version treated every provider as equal and picked the cheapest model anywhere, so I changed it to keep recommendations inside the provider a person already uses, with a separate box for people willing to switch. I also learned to ask what a person's spend is actually for: one interviewee's "₹1,000 to ₹5,000 a month" first sounded like learning platforms, and only a direct question showed it was AI APIs. And an automated read of a pricing page can be out of date, so I checked the Gemini prices on the page myself.
**Stuck on:** The type-check failing after I pasted the new email-capture files, because one component file had not been replaced, so the code using it did not match. Also finding a third person who really pays for LLM APIs: I could confirm only two, so I submitted two instead of padding the list.
Tomorrow: Submitted.

Assumptions
Day 1 is 2026-12-21; deadline assumed 2026-12-27, 11:59 PM IST (release date + 6 days).
Prices are list prices at the date checked in PRICING_SOURCES.md. Cache writes are not modelled, only cache reads.
Quality tiers are by model size, as a judgement. They are explained in MODEL_TIERS.md.
Meterline's gross margin, customer size and funnel rates in UNIT_ECONOMICS.md are my own assumptions, not data.

