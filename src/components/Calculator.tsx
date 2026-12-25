"use client";
// Put this file at src/components/Calculator.tsx

import { useEffect, useMemo, useState } from "react";
import { analyseWorkload } from "@/lib/engine";
import { MODELS } from "@/lib/prices";
import { TIERS } from "@/lib/tiers";
import type { WorkloadLine } from "@/lib/types";
import { STORAGE_KEY, loadLines, newLine, validateLine } from "@/lib/workload";
import Results from "./Results";
import WorkloadForm from "./WorkloadForm";

export default function Calculator() {
  // Reads the saved form once, on first render, so it survives a page reload.
  const [lines, setLines] = useState<WorkloadLine[]>(() => {
    try {
      const saved = loadLines(window.localStorage.getItem(STORAGE_KEY));
      return saved.length > 0 ? saved : [newLine()];
    } catch {
      // Storage can be blocked (private window). Start with the default line.
      return [newLine()];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore: the page still works without saving.
    }
  }, [lines]);

  const { analysis, problems } = useMemo(() => {
    const problems: Record<string, string[]> = {};
    const valid: WorkloadLine[] = [];
    for (const line of lines) {
      const p = validateLine(line);
      if (p.length > 0) problems[line.id] = p;
      else valid.push(line);
    }
    if (valid.length === 0) return { analysis: null, problems };
    try {
      return { analysis: analyseWorkload(valid, MODELS, TIERS), problems };
    } catch {
      return { analysis: null, problems };
    }
  }, [lines]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 text-gray-900">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">LLM Cost Optimizer</h1>
        <p className="mt-2 max-w-2xl text-gray-600">
          Tell us how you use AI APIs. We calculate what you pay today and how much you could save, using
          official list prices and plain math. No AI is used in the calculation.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold">Your usage</h2>
          <WorkloadForm lines={lines} onChange={setLines} problems={problems} />
        </div>
        <div>
          <h2 className="mb-3 text-lg font-semibold">Your savings</h2>
          {analysis ? (
            <Results analysis={analysis} />
          ) : (
            <p className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-600">
              Fill in your requests and tokens to see your savings.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
