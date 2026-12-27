// Put this file at src/lib/provider.test.ts. Run with: npx vitest run
import { describe, expect, it } from "vitest";
import { analyseWorkload, analyseWorkloadWithinProvider } from "./engine";
import { MODELS } from "./prices";
import { TIERS } from "./tiers";
import { newLine } from "./workload";

const providerOf = (id: string) => MODELS.find((m) => m.id === id)?.provider;

describe("within-provider analysis (the realistic default)", () => {
  it("never recommends or routes to a model from another provider", () => {
    for (const quality of ["must_stay_frontier", "good_enough", "cheapest_that_works"] as const) {
      const line = newLine({ modelId: "openai-gpt-6.3-astra", quality, task: "chat" });
      const result = analyseWorkloadWithinProvider([line], MODELS, TIERS).lines[0];
      expect(providerOf(result.recommendedModelId)).toBe("openai");
      if (result.routedModelId) expect(providerOf(result.routedModelId)).toBe("openai");
    }
  });

  it("never saves more than looking across all providers, and the savings still add up", () => {
    const line = newLine({ modelId: "openai-gpt-6.3-astra", quality: "good_enough" });
    const stay = analyseWorkloadWithinProvider([line], MODELS, TIERS);
    const any = analyseWorkload([line], MODELS, TIERS);
    expect(stay.optimisedMonthly).toBeGreaterThan(any.optimisedMonthly - 1e-9);
    const leverSum = Object.values(stay.byLever).reduce((a, b) => a + b, 0);
    expect(leverSum).toBeCloseTo(stay.currentMonthly - stay.optimisedMonthly, 6);
  });

  it("gives a believable result for a frontier-only workload: a real saving, not 99%", () => {
    const line = newLine({ modelId: "openai-gpt-6.3-astra", quality: "must_stay_frontier" });
    const stay = analyseWorkloadWithinProvider([line], MODELS, TIERS);
    expect(stay.optimisedMonthly).toBeGreaterThan(stay.currentMonthly * 0.3);
  });
});
