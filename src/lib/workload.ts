// Workload helpers. Put this file at src/lib/workload.ts
// Pure functions (no React), so they are easy to test.

import type { QualityRequirement, TaskType, WorkloadLine } from "./types";
import { MODELS } from "./prices";

export const STORAGE_KEY = "llm-cost-optimizer:workload:v1";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / assistant",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / Q&A over documents",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay on a frontier model",
  good_enough: "A strong mid-tier model is fine",
  cheapest_that_works: "Cheapest that works",
};

const TASKS = Object.keys(TASK_LABELS) as TaskType[];
const QUALITIES = Object.keys(QUALITY_LABELS) as QualityRequirement[];

export function toNumber(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

function randomId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function newLine(over: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: randomId(),
    modelId: "openai-gpt-6.3-astra",
    requestsPerMonth: 40000,
    avgInputTokens: 3000,
    avgOutputTokens: 400,
    task: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0.5,
    batchableShare: 0,
    ...over,
  };
}

// Turns unknown data (for example from localStorage) into a safe line, or null.
export function sanitizeLine(raw: unknown): WorkloadLine | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.modelId !== "string") return null;
  if (!MODELS.some((m) => m.id === r.modelId)) return null;
  if (!TASKS.includes(r.task as TaskType)) return null;
  if (!QUALITIES.includes(r.quality as QualityRequirement)) return null;
  return {
    id: typeof r.id === "string" && r.id ? r.id : randomId(),
    modelId: r.modelId,
    requestsPerMonth: toNumber(r.requestsPerMonth),
    avgInputTokens: toNumber(r.avgInputTokens),
    avgOutputTokens: toNumber(r.avgOutputTokens),
    task: r.task as TaskType,
    quality: r.quality as QualityRequirement,
    repeatedPrefixShare: clamp01(toNumber(r.repeatedPrefixShare)),
    batchableShare: clamp01(toNumber(r.batchableShare)),
  };
}

// Reads saved lines. Never throws: bad or missing data gives an empty list.
export function loadLines(json: string | null): WorkloadLine[] {
  if (!json) return [];
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeLine)
      .filter((l): l is WorkloadLine => l !== null);
  } catch {
    return [];
  }
}

// Returns a list of problems. An empty list means the line is ready to analyse.
export function validateLine(line: WorkloadLine): string[] {
  const problems: string[] = [];
  if (line.requestsPerMonth <= 0) problems.push("Requests per month must be more than 0.");
  if (line.avgInputTokens <= 0) problems.push("Average input tokens must be more than 0.");
  if (line.avgOutputTokens < 0) problems.push("Average output tokens cannot be negative.");
  return problems;
}

export function formatUsd(n: number): string {
  const abs = Math.abs(n);
  const digits = abs >= 100 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}
