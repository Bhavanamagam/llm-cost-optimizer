// Quality tiers per model per task. Put this file at src/lib/tiers.ts
// Tier 1 = frontier, 2 = strong mid-tier, 3 = good for simple work.
// A model that is missing for a task type is NOT recommended for that task.
// The reasoning and sources for each placement go in MODEL_TIERS.md.

import type { TaskType } from "./types";
import type { Tier, TierTable } from "./engine";
import { MODELS } from "./prices";

const ALL_TASKS: TaskType[] = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
];

// Rule by size. Judgement calls are explained in MODEL_TIERS.md.
const BY_SIZE: Record<"flagship" | "mid" | "small", Partial<Record<TaskType, Tier>>> = {
  // Flagship models are treated as frontier for every task.
  flagship: {
    chat: 1,
    classification_extraction: 1,
    summarisation: 1,
    code_generation: 1,
    rag_qa: 1,
    agentic: 1,
  },
  // Mid-tier models are strong on most tasks. We keep agentic work at tier 2,
  // because multi-step reliability is where mid-tier models usually fall short.
  mid: {
    chat: 2,
    classification_extraction: 2,
    summarisation: 2,
    code_generation: 2,
    rag_qa: 2,
    agentic: 3,
  },
  // Small models are only recommended for simple, high-volume work.
  small: {
    chat: 3,
    classification_extraction: 2,
    summarisation: 3,
    rag_qa: 3,
    // code_generation and agentic left out on purpose: not recommended.
  },
};

export const TIERS: TierTable = Object.fromEntries(
  MODELS.map((m) => [m.id, { ...BY_SIZE[m.size] }]),
);

export { ALL_TASKS };
