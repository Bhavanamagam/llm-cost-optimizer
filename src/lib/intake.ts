// Intake parsing. Put this file at src/lib/intake.ts
// The AI's answer is NEVER trusted. Everything is checked here, in code,
// before it can reach the form or the cost engine.

import type { QualityRequirement, TaskType, WorkloadLine } from "./types";
import { MODELS } from "./prices";
import { clamp01, newLine } from "./workload";

export const MAX_INPUT_CHARS = 1000;
export const MAX_LINES = 8;
const MAX_REQUESTS = 1_000_000_000;
const MAX_TOKENS = 2_000_000;

const TASKS: TaskType[] = [
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
];
const QUALITIES: QualityRequirement[] = ["must_stay_frontier", "good_enough", "cheapest_that_works"];
const FIELDS = [
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "task",
  "quality",
  "repeatedPrefixShare",
  "batchableShare",
] as const;
type Field = (typeof FIELDS)[number];

export interface IntakeResult {
  lines: WorkloadLine[];
  // For each line id, the fields the AI guessed. The UI marks them so the user can check.
  inferred: Record<string, string[]>;
  note: string;
}

function whole(value: unknown, max: number): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return Math.round(n);
}

// Removes a ```json fence if the model added one.
function stripFence(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1] : trimmed;
}

// Turns the AI's raw text into safe workload lines. Returns null if nothing usable.
export function parseIntake(raw: string): IntakeResult | null {
  let data: unknown;
  try {
    data = JSON.parse(stripFence(raw));
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const root = data as Record<string, unknown>;
  if (!Array.isArray(root.lines)) return null;

  const lines: WorkloadLine[] = [];
  const inferred: Record<string, string[]> = {};

  for (const item of root.lines.slice(0, MAX_LINES)) {
    if (typeof item !== "object" || item === null) continue;
    const r = item as Record<string, unknown>;

    // Without real request and input numbers we cannot calculate, so skip the line.
    const requests = whole(r.requestsPerMonth, MAX_REQUESTS);
    const input = whole(r.avgInputTokens, MAX_TOKENS);
    if (requests === null || requests <= 0 || input === null || input <= 0) continue;

    const guessed = new Set<Field>();
    if (Array.isArray(r.inferred)) {
      for (const f of r.inferred) {
        if ((FIELDS as readonly unknown[]).includes(f)) guessed.add(f as Field);
      }
    }

    const base = newLine();
    let modelId = base.modelId;
    if (typeof r.modelId === "string" && MODELS.some((m) => m.id === r.modelId)) {
      modelId = r.modelId;
    } else {
      guessed.add("modelId");
    }

    let output = whole(r.avgOutputTokens, MAX_TOKENS);
    if (output === null) {
      output = 200;
      guessed.add("avgOutputTokens");
    }

    let task: TaskType = "chat";
    if (TASKS.includes(r.task as TaskType)) task = r.task as TaskType;
    else guessed.add("task");

    let quality: QualityRequirement = "good_enough";
    if (QUALITIES.includes(r.quality as QualityRequirement)) quality = r.quality as QualityRequirement;
    else guessed.add("quality");

    const line: WorkloadLine = {
      id: base.id,
      modelId,
      requestsPerMonth: requests,
      avgInputTokens: input,
      avgOutputTokens: output,
      task,
      quality,
      repeatedPrefixShare: clamp01(Number(r.repeatedPrefixShare) || 0),
      batchableShare: clamp01(Number(r.batchableShare) || 0),
    };
    lines.push(line);
    inferred[line.id] = Array.from(guessed);
  }

  if (lines.length === 0) return null;
  const note = typeof root.note === "string" ? root.note.slice(0, 300) : "";
  return { lines, inferred, note };
}
