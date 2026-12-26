"use client";
// Put this file at src/components/WorkloadForm.tsx

import { MODELS } from "@/lib/prices";
import type { QualityRequirement, TaskType, WorkloadLine } from "@/lib/types";
import { QUALITY_LABELS, TASK_LABELS, clamp01, newLine, toNumber } from "@/lib/workload";

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  "open-weight": "Open-weight (Together AI)",
};

const PROVIDERS = Array.from(new Set(MODELS.map((m) => m.provider)));

interface Props {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
  problems: Record<string, string[]>;
  // Fields the AI guessed, per line id. Shown so the user can check them.
  inferred?: Record<string, string[]>;
}

const FIELD_LABELS: Record<string, string> = {
  modelId: "model",
  requestsPerMonth: "requests per month",
  avgInputTokens: "input tokens",
  avgOutputTokens: "output tokens",
  task: "task type",
  quality: "quality requirement",
  repeatedPrefixShare: "repeated prefix",
  batchableShare: "batchable work",
};

const inputClass =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-gray-500">{hint}</span> : null}
    </label>
  );
}

export default function WorkloadForm({ lines, onChange, problems, inferred = {} }: Props) {
  function update(id: string, patch: Partial<WorkloadLine>) {
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function remove(id: string) {
    onChange(lines.filter((l) => l.id !== id));
  }

  return (
    <div className="space-y-4">
      {lines.map((line, index) => (
        <section key={line.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Workload {index + 1}</h3>
            <button
              type="button"
              onClick={() => remove(line.id)}
              disabled={lines.length === 1}
              className="text-sm text-red-600 disabled:cursor-not-allowed disabled:text-gray-400"
            >
              Remove
            </button>
          </div>

          {inferred[line.id]?.length ? (
            <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
              The AI guessed: {inferred[line.id].map((f) => FIELD_LABELS[f] ?? f).join(", ")}. Please check{" "}
              {inferred[line.id].length === 1 ? "it" : "them"}.
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Model you use today">
              <select
                className={inputClass}
                value={line.modelId}
                onChange={(e) => update(line.id, { modelId: e.target.value })}
              >
                {PROVIDERS.map((p) => (
                  <optgroup key={p} label={PROVIDER_LABELS[p] ?? p}>
                    {MODELS.filter((m) => m.provider === p).map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>

            <Field label="What is it used for?">
              <select
                className={inputClass}
                value={line.task}
                onChange={(e) => update(line.id, { task: e.target.value as TaskType })}
              >
                {Object.entries(TASK_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Requests per month">
              <input
                type="number"
                min={0}
                className={inputClass}
                placeholder="0"
                value={line.requestsPerMonth || ""}
                onChange={(e) => update(line.id, { requestsPerMonth: toNumber(e.target.value) })}
              />
            </Field>

            <Field label="Quality requirement">
              <select
                className={inputClass}
                value={line.quality}
                onChange={(e) => update(line.id, { quality: e.target.value as QualityRequirement })}
              >
                {Object.entries(QUALITY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Average input tokens per request" hint="About 750 words is roughly 1,000 tokens.">
              <input
                type="number"
                min={0}
                className={inputClass}
                placeholder="0"
                value={line.avgInputTokens || ""}
                onChange={(e) => update(line.id, { avgInputTokens: toNumber(e.target.value) })}
              />
            </Field>

            <Field label="Average output tokens per request">
              <input
                type="number"
                min={0}
                className={inputClass}
                placeholder="0"
                value={line.avgOutputTokens || ""}
                onChange={(e) => update(line.id, { avgOutputTokens: toNumber(e.target.value) })}
              />
            </Field>

            <Field
              label="Repeated prompt prefix (%)"
              hint="Share of your input that is the same every time, like a system prompt."
            >
              <input
                type="number"
                min={0}
                max={100}
                className={inputClass}
                placeholder="0"
                value={Math.round(line.repeatedPrefixShare * 100) || ""}
                onChange={(e) => update(line.id, { repeatedPrefixShare: clamp01(toNumber(e.target.value) / 100) })}
              />
            </Field>

            <Field label="Batchable work (%)" hint="Share of requests that can wait hours, like nightly jobs.">
              <input
                type="number"
                min={0}
                max={100}
                className={inputClass}
                placeholder="0"
                value={Math.round(line.batchableShare * 100) || ""}
                onChange={(e) => update(line.id, { batchableShare: clamp01(toNumber(e.target.value) / 100) })}
              />
            </Field>
          </div>

          {problems[line.id]?.length ? (
            <ul className="mt-3 list-disc pl-5 text-sm text-red-600">
              {problems[line.id].map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      <button
        type="button"
        onClick={() => onChange([...lines, newLine()])}
        className="rounded-md border border-blue-600 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
      >
        + Add another workload
      </button>
    </div>
  );
}