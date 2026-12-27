// Put this file at src/components/Results.tsx

import { classifySavings } from "@/lib/engine";
import type { LeverSavings, LineAnalysis, WorkloadAnalysis } from "@/lib/engine";
import { MODELS } from "@/lib/prices";
import { formatUsd } from "@/lib/workload";

const MODEL_NAME = new Map(MODELS.map((m) => [m.id, m.name]));
const name = (id: string) => MODEL_NAME.get(id) ?? id;

const LEVER_LABELS: Record<keyof LeverSavings, string> = {
  downgrade: "Move to a cheaper model",
  routing: "Route easy requests to a small model",
  caching: "Cache the repeated prompt prefix",
  batch: "Use the batch API for waiting work",
  committed: "Meterline committed-capacity discount (20%)",
};

function reasonFor(l: LineAnalysis): string {
  const parts: string[] = [];
  if (l.recommendedModelId !== l.currentModelId) {
    parts.push(`Move to ${name(l.recommendedModelId)}.`);
  } else {
    parts.push("Keep your current model.");
  }
  if (l.routedModelId) {
    parts.push(
      `Send about ${Math.round(l.routedShare * 100)}% of easy requests to ${name(l.routedModelId)}.`,
    );
  }
  if (l.savings.caching > 0.005) parts.push("Cache the repeated prompt prefix.");
  if (l.savings.batch > 0.005) parts.push("Run batchable work through the batch API.");
  return parts.join(" ");
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-600">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${tone === "good" ? "text-green-700" : "text-gray-900"}`}>
        {value}
      </p>
    </div>
  );
}

// Shown only when switching provider would save clearly more than staying put.
function worthShowing(stay: WorkloadAnalysis, other: WorkloadAnalysis | undefined): other is WorkloadAnalysis {
  if (!other) return false;
  const extra = stay.optimisedMonthly - other.optimisedMonthly;
  return extra >= 50 && extra >= stay.optimisedMonthly * 0.1;
}

export default function Results({
  analysis,
  crossProvider,
}: {
  analysis: WorkloadAnalysis;
  crossProvider?: WorkloadAnalysis;
}) {
  const band = classifySavings(analysis.monthlySavings);
  const levers = (Object.keys(analysis.byLever) as (keyof LeverSavings)[]).map((key) => ({
    key,
    amount: analysis.byLever[key],
  }));
  const leverTotal = levers.reduce((s, l) => s + Math.max(0, l.amount), 0);
  const veryLarge = analysis.currentMonthly > 0 && analysis.optimisedMonthly < analysis.currentMonthly * 0.1;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="You pay today (per month)" value={formatUsd(analysis.currentMonthly)} />
        <Stat label="Could pay (per month)" value={formatUsd(analysis.optimisedMonthly)} />
        <Stat label="Savings per year" value={formatUsd(analysis.annualSavings)} tone="good" />
      </div>

      {veryLarge ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">This is a very large saving. Please test before you switch.</p>
          <p className="mt-1">
            The suggested models are far cheaper at list price. Run them on your own real prompts and compare
            the answers first. Quality depends on your data, and no table can promise it.
          </p>
        </div>
      ) : null}
      {band === "meterline" ? (
        <div className="rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-900">
          <p className="font-semibold">This is a large saving.</p>
          <p className="mt-1">
            At more than $1,000 a month, a conversation with Meterline about committed capacity may be worth
            your time. The 20% committed discount is already included in the numbers above.
          </p>
        </div>
      ) : null}
      {band === "efficient" ? (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          <p className="font-semibold">You are already running efficiently.</p>
          <p className="mt-1">
            The possible savings are under $50 a month, so optimising may not be worth your time right now.
          </p>
        </div>
      ) : null}

      {worthShowing(analysis, crossProvider) ? (
        <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-800 shadow-sm">
          <p className="font-semibold text-gray-900">Willing to change provider?</p>
          <p className="mt-1">
            The numbers above keep each workload with the provider you use today, so nobody has to rewrite an
            integration. Across all providers the cheapest option that meets your quality bar would bring you to{" "}
            <strong>{formatUsd(crossProvider.optimisedMonthly)}</strong> a month, which is{" "}
            {formatUsd(analysis.optimisedMonthly - crossProvider.optimisedMonthly)} less. That also means new SDK
            code, new prompts and fresh quality testing.
          </p>
        </div>
      ) : null}

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">Where the savings come from</h3>
        <ul className="mt-3 space-y-3">
          {levers.map(({ key, amount }) => (
            <li key={key}>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">{LEVER_LABELS[key]}</span>
                <span className="font-medium text-gray-900">{formatUsd(amount)} / month</span>
              </div>
              <div className="mt-1 h-2 rounded bg-gray-100">
                <div
                  className="h-2 rounded bg-green-600"
                  style={{ width: `${leverTotal > 0 ? (Math.max(0, amount) / leverTotal) * 100 : 0}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-gray-500">
          Levers are applied in order, so savings are never counted twice.
        </p>
      </section>

      <section className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-2 font-medium">Workload</th>
              <th className="px-4 py-2 font-medium">Today</th>
              <th className="px-4 py-2 font-medium">Suggested</th>
              <th className="px-4 py-2 font-medium">Saves / month</th>
            </tr>
          </thead>
          <tbody>
            {analysis.lines.map((l, i) => (
              <tr key={l.lineId} className="border-b border-gray-100 align-top">
                <td className="px-4 py-3 text-gray-900">
                  Workload {i + 1}
                  <p className="mt-1 text-xs text-gray-500">{reasonFor(l)}</p>
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {name(l.currentModelId)}
                  <p className="text-xs text-gray-500">{formatUsd(l.currentMonthly)} / month</p>
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {name(l.recommendedModelId)}
                  <p className="text-xs text-gray-500">{formatUsd(l.optimisedMonthly)} / month</p>
                </td>
                <td className="px-4 py-3 font-medium text-green-700">{formatUsd(l.totalSavings)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="text-xs text-gray-500">
        These are estimates based on list prices from each provider&apos;s official pricing page (see
        PRICING_SOURCES.md in the repository). Quality is matched by task type using the tiers in
        MODEL_TIERS.md. Test a cheaper model on your own tasks before switching.
      </p>
    </div>
  );
}