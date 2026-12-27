# Pricing Sources

Every price used by the cost engine (`src/lib/prices.ts`), with the official page and the date I checked it. All prices are USD per 1M tokens.

> Verification note (2026-12-27): I re-checked the OpenAI, Anthropic, Mistral, DeepSeek and Together AI prices against their official pages on this date, and they matched the table. The Gemini 3.8 Flash and 3.5 Flash-Lite prices I confirmed myself on the pricing page the same day. Gemini 3.1 Pro Preview matched an automated read of the page.

## OpenAI
- gpt-6.3-astra (flagship): input $8.00 / cached input $0.40 / output $40.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-27
- gpt-6.1-terra (mid): input $1.00 / cached input $0.05 / output $5.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-27
- gpt-6-luna (smallest): input $0.10 / cached input $0.01 / output $0.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-27
- Batch: batch rates are exactly 50% of standard rates in the table — https://developers.openai.com/api/docs/pricing — checked 2026-12-27
- Short-context rates only (up to 272,000 input tokens).

## Anthropic
- Claude Fable 5.2 (flagship): input $8 / cache read $0.20 / output $40 — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-27
- Claude Sonnet 5.6 (mid): input $2 / cache read $0.10 / output $10 — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-27
- Claude Haiku 5.5 (smallest): input $0.10 / cache read $0.01 / output $0.50 for prompts up to 100,000 tokens (higher above that) — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-27
- Batch discount: 50% on input and output — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-27
- Prompt caching: 5-minute cache write costs more than base input (e.g. $10 vs $8 for Fable 5.2). The engine only counts cache reads as savings and does not model cache writes (assumption).

## Google (Gemini)
- Gemini 3.1 Pro Preview (flagship): input $2.00 / cache $0.20 / output $12.00 for prompts up to 200k tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-27
- Gemini 3.8 Flash (mid): input $0.75 / cache $0.075 / output $3.75, valid through 2026-12-31 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-27
- Gemini 3.5 Flash-Lite (smallest): input $0.30 / cache $0.03 / output $2.50 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-27
- Batch API: 50% cost reduction — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-27
- Context caching also has an hourly storage fee ($0.50 per 1M tokens per hour for 3.8 Flash until 2026-12-31, $1.00 for 3.5 Flash-Lite). The engine does not include storage fees (assumption).
- The page says Pro and Flash prices rise on 2027-01-01.

## Mistral
- Mistral Large 4 (flagship): input $0.7 / cached input $0.07 / output $2.1 — https://docs.mistral.ai/inference/pricing — checked 2026-12-27
- Mistral Small 4 (mid): input $0.15 / output $0.6 — https://docs.mistral.ai/inference/pricing — checked 2026-12-27
- Ministral 3 (3B) (smallest): input $0.1 / output $0.1 — https://docs.mistral.ai/inference/pricing — checked 2026-12-27
- No batch discount is listed on the page, so none is assumed.

## DeepSeek
- deepseek-v4-pro (flagship): cache hit $0.044 / cache miss $1.32 / output $3.96 (peak hours) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-27
- deepseek-flash (smallest): cache hit $0.006 / cache miss $0.30 / output $1.20 (peak hours) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-27
- Off-peak prices are half the peak prices. I use the peak (higher) price on purpose, so savings are not overstated.
- DeepSeek lists only two models, so there is no mid-tier entry.

## Open-weight models, hosted on Together AI
- Kimi K3 (flagship): input $3.00 / cached input $0.30 / output $15.00 — https://www.together.ai/pricing — checked 2026-12-27
- GLM-5.3 (mid): input $1.26 / cached input $0.234 / output $3.96 — https://www.together.ai/pricing — checked 2026-12-27
- Qwen3.5 9B (smallest): input $0.17 / output $0.25 — https://www.together.ai/pricing — checked 2026-12-27
- No batch discount is stated on the page, so none is assumed.
- Groq's public page did not show per-token prices for Llama (it showed "ContactSales"), so I used Together AI instead.

## Other assumptions
- Meterline committed-capacity discount: a flat 20% off list price (given in the assignment).
- Routing: share of "easy" requests sent to a small model is an assumption, listed in `src/lib/engine.ts`.