// Cost engine. Put this file at src/lib/engine.ts
// 100% deterministic: no AI, no network. Same input always gives the same output.
//
// ORDER IN WHICH LEVERS ARE APPLIED (this order is what prevents double counting):
//   1. Downgrade  - pick the cheapest model that meets the quality requirement.
//   2. Routing    - send an "easy" share of traffic to a cheaper model, rest stays.
//   3. Caching    - price the repeated prefix at cache-read rates, on the models
//                   chosen in steps 1-2 (never on a model we just replaced).
//   4. Batch      - batchable share gets batch pricing, but only where it beats
//                   caching (we assume batch and cache do NOT stack, to be safe).
//   5. Committed  - flat 20% off the remaining spend (Meterline's discount).
// Each lever's saving = cost before the lever minus cost after it, so the
// savings always add up exactly to current - optimised.

import type {
  ModelPrice,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "./types";

export type Tier = 1 | 2 | 3; // 1 = frontier, 2 = strong mid-tier, 3 = basic
export type TierTable = Record<string, Partial<Record<TaskType, Tier>>>;

export const COMMITTED_DISCOUNT = 0.2; // assumption from the brief: flat 20% off list

// Assumption: share of requests that are "easy" enough for a small model.
// Classification is mostly easy; agentic work rarely is.
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  classification_extraction: 0.6,
  summarisation: 0.4,
  chat: 0.3,
  rag_qa: 0.3,
  code_generation: 0.15,
  agentic: 0.1,
};
// If the user says "must stay frontier", we route only half as much.
const FRONTIER_ROUTING_FACTOR = 0.5;

const MAX_TIER: Record<QualityRequirement, Tier> = {
  must_stay_frontier: 1,
  good_enough: 2,
  cheapest_that_works: 3,
};

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  committed: number;
}

export interface LineAnalysis {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  routedModelId: string | null;
  routedShare: number;
  currentMonthly: number;
  optimisedMonthly: number;
  savings: LeverSavings;
  totalSavings: number;
}

export interface WorkloadAnalysis {
  lines: LineAnalysis[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: LeverSavings;
}

const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

interface CostOptions {
  cache: boolean;
  batch: boolean;
}

function perRequestCosts(model: ModelPrice, line: WorkloadLine) {
  const inTok = line.avgInputTokens;
  const outCost = line.avgOutputTokens * model.outputPerMillion;
  const plainIn = inTok * model.inputPerMillion;
  const cacheRate = model.cacheReadPerMillion ?? model.inputPerMillion;
  const prefix = line.repeatedPrefixShare;
  const cachedIn =
    inTok * (1 - prefix) * model.inputPerMillion + inTok * prefix * cacheRate;
  return {
    plain: (plainIn + outCost) / 1_000_000,
    cached: (cachedIn + outCost) / 1_000_000,
  };
}

function segmentCost(
  model: ModelPrice,
  line: WorkloadLine,
  share: number,
  opts: CostOptions,
): number {
  const requests = line.requestsPerMonth * share;
  const { plain, cached } = perRequestCosts(model, line);
  const live = opts.cache ? cached : plain;
  if (!opts.batch) return requests * live;
  const batchRequests = requests * line.batchableShare;
  const batchPrice = plain * (1 - (model.batchDiscount ?? 0));
  // Batch traffic takes whichever is cheaper: batch price or the live price.
  return (requests - batchRequests) * live + batchRequests * Math.min(batchPrice, live);
}

export function analyseLine(
  rawLine: WorkloadLine,
  models: ModelPrice[],
  tiers: TierTable,
): LineAnalysis {
  const current = models.find((m) => m.id === rawLine.modelId);
  if (!current) throw new Error(`Unknown model: ${rawLine.modelId}`);

  const line: WorkloadLine = {
    ...rawLine,
    repeatedPrefixShare: clamp01(rawLine.repeatedPrefixShare),
    batchableShare: clamp01(rawLine.batchableShare),
  };
  const plain = (m: ModelPrice) =>
    segmentCost(m, line, 1, { cache: false, batch: false });
  const cheapest = (list: ModelPrice[]): ModelPrice | null =>
    list.reduce<ModelPrice | null>(
      (best, m) => (best === null || plain(m) < plain(best) ? m : best),
      null,
    );
  const tierOf = (m: ModelPrice) => tiers[m.id]?.[line.task];

  const currentMonthly = plain(current);

  // 1. Downgrade
  const maxTier = MAX_TIER[line.quality];
  const allowed = models.filter((m) => {
    const t = tierOf(m);
    return t !== undefined && t <= maxTier;
  });
  const candidate = cheapest(allowed);
  const base =
    candidate && plain(candidate) < currentMonthly ? candidate : current;
  const afterDowngrade = plain(base);

  // 2. Routing (only to models of tier 2 or better, so quality stays safe)
  const router = cheapest(
    models.filter((m) => {
      const t = tierOf(m);
      return t !== undefined && t <= 2;
    }),
  );
  const useRouting =
    router !== null && router.id !== base.id && plain(router) < afterDowngrade;
  const routedShare = useRouting
    ? ROUTING_EASY_SHARE[line.task] *
      (line.quality === "must_stay_frontier" ? FRONTIER_ROUTING_FACTOR : 1)
    : 0;
  const segments: { model: ModelPrice; share: number }[] =
    useRouting && router
      ? [
          { model: base, share: 1 - routedShare },
          { model: router, share: routedShare },
        ]
      : [{ model: base, share: 1 }];

  const costOf = (opts: CostOptions) =>
    segments.reduce((sum, s) => sum + segmentCost(s.model, line, s.share, opts), 0);

  const afterRouting = costOf({ cache: false, batch: false });
  // 3. Caching, 4. Batch, 5. Committed
  const afterCaching = costOf({ cache: true, batch: false });
  const afterBatch = costOf({ cache: true, batch: true });
  const optimisedMonthly = afterBatch * (1 - COMMITTED_DISCOUNT);

  const savings: LeverSavings = {
    downgrade: currentMonthly - afterDowngrade,
    routing: afterDowngrade - afterRouting,
    caching: afterRouting - afterCaching,
    batch: afterCaching - afterBatch,
    committed: afterBatch - optimisedMonthly,
  };

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: base.id,
    routedModelId: useRouting && router ? router.id : null,
    routedShare,
    currentMonthly,
    optimisedMonthly,
    savings,
    totalSavings: currentMonthly - optimisedMonthly,
  };
}

function combine(results: LineAnalysis[]): WorkloadAnalysis {
  const byLever: LeverSavings = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    committed: 0,
  };
  for (const r of results) {
    for (const k of Object.keys(byLever) as (keyof LeverSavings)[]) {
      byLever[k] += r.savings[k];
    }
  }
  const currentMonthly = results.reduce((s, r) => s + r.currentMonthly, 0);
  const optimisedMonthly = results.reduce((s, r) => s + r.optimisedMonthly, 0);
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings: currentMonthly - optimisedMonthly,
    annualSavings: (currentMonthly - optimisedMonthly) * 12,
    byLever,
  };
}

// Looks across ALL providers. Gives the biggest possible saving, but switching
// provider means new SDK code, new prompts and new quality testing.
export function analyseWorkload(
  lines: WorkloadLine[],
  models: ModelPrice[],
  tiers: TierTable,
): WorkloadAnalysis {
  return combine(lines.map((l) => analyseLine(l, models, tiers)));
}

// The realistic default: each workload stays with its CURRENT provider and only
// moves between that provider's own models. Nobody has to rewrite integrations.
export function analyseWorkloadWithinProvider(
  lines: WorkloadLine[],
  models: ModelPrice[],
  tiers: TierTable,
): WorkloadAnalysis {
  return combine(
    lines.map((l) => {
      const current = models.find((m) => m.id === l.modelId);
      if (!current) throw new Error(`Unknown model: ${l.modelId}`);
      return analyseLine(
        l,
        models.filter((m) => m.provider === current.provider),
        tiers,
      );
    }),
  );
}

// Honest messaging rules from the brief.
export type SavingsBand = "meterline" | "normal" | "efficient";
export function classifySavings(monthlySavings: number): SavingsBand {
  if (monthlySavings > 1000) return "meterline";
  if (monthlySavings < 50) return "efficient";
  return "normal";
}