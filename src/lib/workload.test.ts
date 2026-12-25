// Put this file at src/lib/workload.test.ts. Run with: npx vitest run
import { describe, expect, it } from "vitest";
import {
  formatUsd,
  loadLines,
  newLine,
  sanitizeLine,
  toNumber,
  validateLine,
} from "./workload";

describe("workload helpers", () => {
  it("toNumber rejects bad and negative values", () => {
    expect(toNumber("12")).toBe(12);
    expect(toNumber("abc", 5)).toBe(5);
    expect(toNumber(-3)).toBe(0);
  });

  it("loadLines survives broken or missing saved data", () => {
    expect(loadLines(null)).toEqual([]);
    expect(loadLines("{not json")).toEqual([]);
    expect(loadLines('{"a":1}')).toEqual([]);
  });

  it("sanitizeLine drops unknown models and clamps shares", () => {
    expect(sanitizeLine({ ...newLine(), modelId: "does-not-exist" })).toBeNull();
    const fixed = sanitizeLine({ ...newLine(), repeatedPrefixShare: 5 });
    expect(fixed?.repeatedPrefixShare).toBe(1);
  });

  it("a saved line round-trips through JSON (form survives reload)", () => {
    const line = newLine({ requestsPerMonth: 1234 });
    const restored = loadLines(JSON.stringify([line]));
    expect(restored).toHaveLength(1);
    expect(restored[0].requestsPerMonth).toBe(1234);
  });

  it("validateLine flags empty usage", () => {
    expect(validateLine(newLine())).toEqual([]);
    expect(validateLine(newLine({ requestsPerMonth: 0 })).length).toBe(1);
  });

  it("formatUsd formats money", () => {
    expect(formatUsd(1234.5)).toBe("$1,235");
    expect(formatUsd(5)).toBe("$5.00");
  });
});
