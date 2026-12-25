// Price table. Put this file at src/lib/prices.ts
// Every number must trace to an official page listed in PRICING_SOURCES.md.
// All prices are USD per 1M tokens. batchDiscount 0.5 means batch costs 50% less.
//
// IMPORTANT: re-open each sourceUrl, compare the numbers, and update checkedOn
// to the day YOU verified it. Prices change often.

import type { ModelPrice } from "./types";

export const MODELS: ModelPrice[] = [
  // ---------- OpenAI ----------
  {
    id: "openai-gpt-6.3-astra",
    provider: "openai",
    size: "flagship",
    name: "gpt-6.3-astra",
    inputPerMillion: 8.0,
    outputPerMillion: 40.0,
    cacheReadPerMillion: 0.4,
    batchDiscount: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-24",
  },
  {
    id: "openai-gpt-6.1-terra",
    provider: "openai",
    size: "mid",
    name: "gpt-6.1-terra",
    inputPerMillion: 1.0,
    outputPerMillion: 5.0,
    cacheReadPerMillion: 0.05,
    batchDiscount: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-24",
  },
  {
    id: "openai-gpt-6-luna",
    provider: "openai",
    size: "small",
    name: "gpt-6-luna",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cacheReadPerMillion: 0.01,
    batchDiscount: 0.5,
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    checkedOn: "2026-12-24",
  },

  // ---------- Anthropic ----------
  {
    id: "anthropic-fable-5.2",
    provider: "anthropic",
    size: "flagship",
    name: "Claude Fable 5.2",
    inputPerMillion: 8.0,
    outputPerMillion: 40.0,
    cacheReadPerMillion: 0.2,
    batchDiscount: 0.5,
    sourceUrl: "https://platform.claude.com/docs/about-claude/pricing",
    checkedOn: "2026-12-25",
  },
  {
    id: "anthropic-sonnet-5.6",
    provider: "anthropic",
    size: "mid",
    name: "Claude Sonnet 5.6",
    inputPerMillion: 2.0,
    outputPerMillion: 10.0,
    cacheReadPerMillion: 0.1,
    batchDiscount: 0.5,
    sourceUrl: "https://platform.claude.com/docs/about-claude/pricing",
    checkedOn: "2026-12-25",
  },
  {
    id: "anthropic-haiku-5.5",
    provider: "anthropic",
    size: "small",
    name: "Claude Haiku 5.5 (prompts up to 100k tokens)",
    inputPerMillion: 0.1,
    outputPerMillion: 0.5,
    cacheReadPerMillion: 0.01,
    batchDiscount: 0.5,
    sourceUrl: "https://platform.claude.com/docs/about-claude/pricing",
    checkedOn: "2026-12-25",
  },

  // ---------- Google (Gemini) ----------
  // NOTE: this copy of the Gemini page was dated 2026-10-27. Re-verify before
  // you submit. The page also says Pro and Flash prices rise on 2027-01-01.
  {
    id: "google-gemini-3.1-pro-preview",
    provider: "google",
    size: "flagship",
    name: "Gemini 3.1 Pro Preview (prompts up to 200k tokens)",
    inputPerMillion: 2.0,
    outputPerMillion: 12.0,
    cacheReadPerMillion: 0.2,
    batchDiscount: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedOn: "2026-10-27",
  },
  {
    id: "google-gemini-3.8-flash",
    provider: "google",
    size: "mid",
    name: "Gemini 3.8 Flash (price valid through 2026-12-31)",
    inputPerMillion: 0.75,
    outputPerMillion: 3.75,
    cacheReadPerMillion: 0.075,
    batchDiscount: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedOn: "2026-10-27",
  },
  {
    id: "google-gemini-3.5-flash-lite",
    provider: "google",
    size: "small",
    name: "Gemini 3.5 Flash-Lite",
    inputPerMillion: 0.3,
    outputPerMillion: 2.5,
    cacheReadPerMillion: 0.03,
    batchDiscount: 0.5,
    sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing",
    checkedOn: "2026-10-27",
  },

  // ---------- Mistral ----------
  // The page lists no batch discount, so batchDiscount is left out (= none).
  {
    id: "mistral-large-4",
    provider: "mistral",
    size: "flagship",
    name: "Mistral Large 4",
    inputPerMillion: 0.7,
    outputPerMillion: 2.1,
    cacheReadPerMillion: 0.07,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedOn: "2026-12-24",
  },
  {
    id: "mistral-small-4",
    provider: "mistral",
    size: "mid",
    name: "Mistral Small 4",
    inputPerMillion: 0.15,
    outputPerMillion: 0.6,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedOn: "2026-12-24",
  },
  {
    id: "mistral-ministral-3-3b",
    provider: "mistral",
    size: "small",
    name: "Ministral 3 (3B)",
    inputPerMillion: 0.1,
    outputPerMillion: 0.1,
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    checkedOn: "2026-12-24",
  },

  // ---------- DeepSeek ----------
  // DeepSeek lists only two models, so there is no separate mid-tier.
  // We use the PEAK-hour prices (the higher, safer number). Off-peak is half.
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    size: "flagship",
    name: "deepseek-v4-pro (peak price)",
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    cacheReadPerMillion: 0.044,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedOn: "2026-12-24",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    size: "small",
    name: "deepseek-flash (peak price)",
    inputPerMillion: 0.3,
    outputPerMillion: 1.2,
    cacheReadPerMillion: 0.006,
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    checkedOn: "2026-12-24",
  },

  // ---------- Open-weight models on Together AI (hosted provider) ----------
  // The Together page states no batch discount, so none is assumed.
  {
    id: "together-kimi-k3",
    provider: "open-weight",
    size: "flagship",
    name: "Kimi K3 (Together AI)",
    inputPerMillion: 3.0,
    outputPerMillion: 15.0,
    cacheReadPerMillion: 0.3,
    sourceUrl: "https://www.together.ai/pricing",
    checkedOn: "2026-12-25",
  },
  {
    id: "together-glm-5.3",
    provider: "open-weight",
    size: "mid",
    name: "GLM-5.3 (Together AI)",
    inputPerMillion: 1.26,
    outputPerMillion: 3.96,
    cacheReadPerMillion: 0.234,
    sourceUrl: "https://www.together.ai/pricing",
    checkedOn: "2026-12-25",
  },
  {
    id: "together-qwen3.5-9b",
    provider: "open-weight",
    size: "small",
    name: "Qwen3.5 9B (Together AI)",
    inputPerMillion: 0.17,
    outputPerMillion: 0.25,
    sourceUrl: "https://www.together.ai/pricing",
    checkedOn: "2026-12-25",
  },
];
