// Put this file at src/lib/prices.test.ts. Run with: npx vitest run
import { describe, expect, it } from "vitest";
import { MODELS } from "./prices";
import { TIERS } from "./tiers";

describe("price table", () => {
  it("has at least six providers", () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    expect(providers.size).toBeGreaterThanOrEqual(6);
  });

  it("every model has an official https source and a valid date", () => {
    for (const m of MODELS) {
      expect(m.sourceUrl.startsWith("https://")).toBe(true);
      expect(m.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.inputPerMillion).toBeGreaterThan(0);
      expect(m.outputPerMillion).toBeGreaterThan(0);
    }
  });

  it("every model id is unique and has tiers", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(TIERS[id]).toBeDefined();
  });
});
