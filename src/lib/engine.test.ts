// Put this file at src/lib/engine.test.ts. Run with: npx vitest run
import { describe, expect, it } from "vitest";
import {
  analyseLine,
  analyseWorkload,
  classifySavings,
  type TierTable,
} from "./engine";
import type { ModelPrice, WorkloadLine } from "./types";

// Fake prices on purpose: tests must not depend on real, changing prices.
const mk = (
  id: string,
  size: ModelPrice["size"],
  inP: number,
  outP: number,
  cache: number,
): ModelPrice => ({
  id,
  provider: "openai",
  size,
  name: id,
  inputPerMillion: inP,
  outputPerMillion: outP,
  cacheReadPerMillion: cache,
  batchDiscount: 0.5,
  sourceUrl: "https://example.com",
  checkedOn: "2026-12-22",
});

const BIG = mk("big", "flagship", 10, 30, 1);
const MID = mk("mid", "mid", 2, 6, 0.2);
const SMALL = mk("small", "small", 0.2, 0.6, 0.02);
const ALL = [BIG, MID, SMALL];
const TIERS: TierTable = {
  big: { chat: 1 },
  mid: { chat: 2 },
  small: { chat: 3 },
};

const line = (over: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "l1",
  modelId: "big",
  requestsPerMonth: 1000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  task: "chat",
  quality: "good_enough",
  repeatedPrefixShare: 0,
  batchableShare: 0,
  ...over,
});

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // 1000 * (1000*10 + 500*30) / 1e6 = 25
    const r = analyseLine(line(), [BIG], TIERS);
    expect(r.currentMonthly).toBeCloseTo(25, 6);
  });

  it("downgrades to the cheapest model that meets 'good enough'", () => {
    const r = analyseLine(line({ quality: "good_enough" }), ALL, TIERS);
    expect(r.recommendedModelId).toBe("mid"); // small is tier 3, not allowed
    expect(r.savings.downgrade).toBeCloseTo(20, 6); // 25 - 5
  });

  it("never downgrades below frontier when quality must stay frontier", () => {
    const r = analyseLine(line({ quality: "must_stay_frontier" }), ALL, TIERS);
    expect(r.recommendedModelId).toBe("big");
    expect(r.savings.downgrade).toBe(0);
    // routing sends 0.3 * 0.5 = 15% of traffic to mid: 0.15 * (25 - 5) = 3
    expect(r.routedModelId).toBe("mid");
    expect(r.savings.routing).toBeCloseTo(3, 6);
  });

  it("prices a cached prefix at cache-read rates", () => {
    // only BIG exists, so no downgrade or routing. prefix 50%:
    // saved per request = 500 tokens * (10 - 1) = 4500 -> *1000/1e6 = 4.5
    const r = analyseLine(line({ repeatedPrefixShare: 0.5 }), [BIG], TIERS);
    expect(r.savings.caching).toBeCloseTo(4.5, 6);
  });

  it("applies batch pricing to the batchable share only", () => {
    // 50% batchable, 50% discount -> saves 25% of 25 = 6.25
    const r = analyseLine(line({ batchableShare: 0.5 }), [BIG], TIERS);
    expect(r.savings.batch).toBeCloseTo(6.25, 6);
  });

  it("applies the flat 20% committed discount last", () => {
    const r = analyseLine(line(), [BIG], TIERS);
    expect(r.optimisedMonthly).toBeCloseTo(20, 6);
    expect(r.savings.committed).toBeCloseTo(5, 6);
  });

  it("does not double-count levers (caching is priced on the NEW model)", () => {
    const r = analyseLine(
      line({ repeatedPrefixShare: 0.5, batchableShare: 0.3 }),
      ALL,
      TIERS,
    );
    // Caching saving must use MID's prices (0.9), not BIG's (4.5).
    expect(r.savings.caching).toBeCloseTo(0.9, 6);
    // All lever savings add up exactly to the total saving.
    const sum = Object.values(r.savings).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 9);
    expect(r.totalSavings).toBeCloseTo(sum, 9);
  });

  it("sums several lines and reports annual savings", () => {
    const w = analyseWorkload(
      [line({ id: "a" }), line({ id: "b", quality: "must_stay_frontier" })],
      ALL,
      TIERS,
    );
    expect(w.currentMonthly).toBeCloseTo(50, 6);
    expect(w.annualSavings).toBeCloseTo(w.monthlySavings * 12, 9);
  });

  it("is honest about small and large savings", () => {
    expect(classifySavings(30)).toBe("efficient");
    expect(classifySavings(500)).toBe("normal");
    expect(classifySavings(1500)).toBe("meterline");
  });
});
