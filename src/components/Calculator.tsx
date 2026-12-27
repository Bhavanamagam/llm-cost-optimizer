"use client";
// Put this file at src/components/Calculator.tsx

import { useEffect, useMemo, useState } from "react";
import { analyseWorkload, analyseWorkloadWithinProvider, classifySavings } from "@/lib/engine";
import { MODELS } from "@/lib/prices";
import { TIERS } from "@/lib/tiers";
import type { WorkloadLine } from "@/lib/types";
import { STORAGE_KEY, loadLines, newLine, validateLine } from "@/lib/workload";
import type { IntakeResult } from "@/lib/intake";
import IntakeBox from "./IntakeBox";
import Results from "./Results";
import ShareReport from "./ShareReport";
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

  // Fields the AI guessed, so the form can ask the user to check them.
  const [inferred, setInferred] = useState<Record<string, string[]>>({});

  function handleIntake(result: IntakeResult) {
    setLines(result.lines);
    setInferred(result.inferred);
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore: the page still works without saving.
    }
  }, [lines]);

  const { analysis, crossProvider, problems, validLines } = useMemo(() => {
    const problems: Record<string, string[]> = {};
    const valid: WorkloadLine[] = [];
    for (const line of lines) {
      const p = validateLine(line);
      if (p.length > 0) problems[line.id] = p;
      else valid.push(line);
    }
    if (valid.length === 0) return { analysis: null, crossProvider: null, problems, validLines: valid };
    try {
      return {
        analysis: analyseWorkloadWithinProvider(valid, MODELS, TIERS),
        crossProvider: analyseWorkload(valid, MODELS, TIERS),
        problems,
        validLines: valid,
      };
    } catch {
      return { analysis: null, crossProvider: null, problems, validLines: valid };
    }
  }, [lines]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 text-gray-900">
      <IntakeBox onResult={handleIntake} />

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold">Your usage</h2>
          <WorkloadForm lines={lines} onChange={setLines} problems={problems} inferred={inferred} />
        </div>
        <div>
          <h2 className="mb-3 text-lg font-semibold">Your savings</h2>
          {analysis ? (
            <div className="space-y-6">
              <Results analysis={analysis} crossProvider={crossProvider ?? undefined} />
              {/* The key resets the box when the numbers change, so a link never shows old numbers. */}
              <ShareReport
                key={JSON.stringify(validLines)}
                lines={validLines}
                highSavings={classifySavings(analysis.monthlySavings) === "meterline"}
              />
            </div>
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