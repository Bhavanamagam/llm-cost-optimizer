// Core types for the cost engine. Put this file at src/lib/types.ts

export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "open-weight";

export type ModelSize = "flagship" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export interface ModelPrice {
  id: string;
  provider: Provider;
  size: ModelSize;
  name: string;
  inputPerMillion: number; // USD per 1M input tokens
  outputPerMillion: number; // USD per 1M output tokens
  cacheReadPerMillion?: number; // USD per 1M cached input tokens
  batchDiscount?: number; // e.g. 0.5 means 50% off
  sourceUrl: string; // official pricing page
  checkedOn: string; // YYYY-MM-DD
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  repeatedPrefixShare: number; // 0 to 1
  batchableShare: number; // 0 to 1
}
