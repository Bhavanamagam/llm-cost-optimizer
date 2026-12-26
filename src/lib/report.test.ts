// Put this file at src/lib/report.test.ts. Run with: npx vitest run
import { describe, expect, it } from "vitest";
import {
  MAX_REPORT_LINES,
  REPORT_ID_LENGTH,
  generateReportId,
  headline,
  isValidReportId,
  parseReportLines,
  summariseLines,
} from "./report";

const goodLine = {
  id: "abc",
  modelId: "openai-gpt-6.3-astra",
  requestsPerMonth: 40000,
  avgInputTokens: 800,
  avgOutputTokens: 200,
  task: "chat",
  quality: "good_enough",
  repeatedPrefixShare: 0.5,
  batchableShare: 0,
};

describe("report ids", () => {
  it("makes ids of the right length that pass validation and do not repeat", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const id = generateReportId();
      expect(id).toHaveLength(REPORT_ID_LENGTH);
      expect(isValidReportId(id)).toBe(true);
      seen.add(id);
    }
    expect(seen.size).toBe(300);
  });

  it("rejects ids that are the wrong shape (including attempts to break a query)", () => {
    expect(isValidReportId("short")).toBe(false);
    expect(isValidReportId("ABCDEFGHIJ")).toBe(false);
    expect(isValidReportId("abcdefghi0")).toBe(false);
    expect(isValidReportId("abcdefghij&select=*")).toBe(false);
    expect(isValidReportId(12345)).toBe(false);
    expect(isValidReportId(null)).toBe(false);
  });
});

describe("parseReportLines", () => {
  it("accepts good lines, renames the ids and drops unknown fields such as an email", () => {
    const lines = parseReportLines([{ ...goodLine, email: "me@example.com" }]);
    expect(lines).not.toBeNull();
    expect(lines![0].id).toBe("line1");
    expect(JSON.stringify(lines)).not.toContain("example.com");
  });

  it("rejects anything that is not a sensible list of valid lines", () => {
    expect(parseReportLines("nope")).toBeNull();
    expect(parseReportLines([])).toBeNull();
    expect(parseReportLines(Array.from({ length: MAX_REPORT_LINES + 1 }, () => goodLine))).toBeNull();
    expect(parseReportLines([{ ...goodLine, requestsPerMonth: 0 }])).toBeNull();
    expect(parseReportLines([{ ...goodLine, modelId: "made-up-model" }])).toBeNull();
    expect(parseReportLines([{ ...goodLine, requestsPerMonth: 1e12 }])).toBeNull();
    expect(parseReportLines([goodLine, { ...goodLine, task: "dance" }])).toBeNull();
  });
});

describe("summary and headline", () => {
  it("recomputes the totals so that savings equal current minus optimised", () => {
    const lines = parseReportLines([goodLine])!;
    const s = summariseLines(lines);
    expect(s.currentMonthly).toBeGreaterThan(0);
    expect(s.monthlySavings).toBeCloseTo(s.currentMonthly - s.optimisedMonthly, 6);
    expect(s.annualSavings).toBeCloseTo(s.monthlySavings * 12, 6);
  });

  it("says 'already efficient' for savings under $50 a month and shows the yearly figure otherwise", () => {
    const tiny = summariseLines(parseReportLines([{ ...goodLine, requestsPerMonth: 20 }])!);
    expect(headline(tiny).title).toBe("Already running efficiently");
    const big = summariseLines(parseReportLines([{ ...goodLine, requestsPerMonth: 5_000_000 }])!);
    expect(headline(big).title).toContain("a year");
  });
});