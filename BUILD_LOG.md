# Build Log

## Day 1 — 2026-12-21
**Hours worked:** 1
**Shipped today:** Created the GitHub repo and started the build log.
**Learned:** I read the full brief and planned the 6 days.
**Stuck on:** Nothing yet.
**Tomorrow:** Set up the Next.js app and build the cost engine.


## Day 2 — 2026-12-22
**Hours worked:** 3
**Shipped today:** Core TypeScript types (src/lib/types.ts), the cost engine with 5 savings levers (src/lib/engine.ts), and 9 unit tests (src/lib/engine.test.ts).
**Learned:** The order of the levers matters. If caching is priced on the old model instead of the new one, savings get double-counted. Also learned that typing a slash in the GitHub filename creates folders.
**Stuck on:** I created a duplicate folder path (src/lib/src/lib) by mistake and fixed it by moving the file.
**Tomorrow:** Set up the Next.js app locally, run the tests, and build the price table with official sources.

## Day 3 — 2026-12-23
**Hours worked:** 3
**Shipped today:** Finished the cost engine and its 9 unit tests (committed in the early hours). Started customer outreach: messaged a senior and sent a LinkedIn request.
**Learned:** What an LLM API is and how tokens are priced (input vs output tokens). Also learned that many teams build their own cost trackers instead of using a tool.
**Stuck on:** LinkedIn blocked direct messages to non-connections (premium only), so I switched to connection requests and asking people I know.
**Tomorrow:** Set up the Next.js app locally, install Vitest and run the tests, then build the price table.

## Day 4 — 2026-12-24
**Hours worked:** 3
**Shipped today:** Set up the Next.js app locally (TypeScript, Tailwind) from a fresh clone of the repo. Installed Vitest and ran all 9 engine tests successfully.
**Learned:** How npm peer dependency conflicts work (Vitest needed a newer @types/node), and that create-next-app creates its own .git folder that must not be copied into an existing repo.
**Stuck on:** Peer dependency conflict while installing Vitest, fixed by upgrading @types/node to version 22. Also had an old local folder with the same name, so I renamed it.
**Tomorrow:** Build the price table with official sources and the workload form.


