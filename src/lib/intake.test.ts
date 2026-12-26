// Put this file at src/lib/intake.test.ts. Run with: npx vitest run
import { describe, expect, it } from "vitest";
import { MAX_LINES, parseIntake } from "./intake";
import { createDailyCap, createLimiter } from "./ratelimit";

const good = {
  lines: [
    {
      modelId: "openai-gpt-6.3-astra",
      requestsPerMonth: 40000,
      avgInputTokens: 800,
      avgOutputTokens: 200,
      task: "chat",
      quality: "good_enough",
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
      inferred: ["avgOutputTokens"],
    },
  ],
  note: "ok",
};

describe("AI intake validation", () => {
  it("accepts a well-formed answer and keeps the AI's guesses", () => {
    const r = parseIntake(JSON.stringify(good));
    expect(r?.lines).toHaveLength(1);
    const id = r!.lines[0].id;
    expect(r!.inferred[id]).toContain("avgOutputTokens");
  });

  it("accepts an answer wrapped in a code fence", () => {
    const r = parseIntake("```json\n" + JSON.stringify(good) + "\n```");
    expect(r?.lines).toHaveLength(1);
  });

  it("rejects text that is not JSON", () => {
    expect(parseIntake("Sure! Here is your table")).toBeNull();
  });

  it("rejects the wrong shape", () => {
    expect(parseIntake('{"lines":"nope"}')).toBeNull();
    expect(parseIntake("[1,2,3]")).toBeNull();
  });

  it("replaces an unknown model with the default and marks it as guessed", () => {
    const bad = { lines: [{ ...good.lines[0], modelId: "made-up-model" }] };
    const r = parseIntake(JSON.stringify(bad));
    const id = r!.lines[0].id;
    expect(r!.lines[0].modelId).not.toBe("made-up-model");
    expect(r!.inferred[id]).toContain("modelId");
  });

  it("drops lines with no usable request volume", () => {
    const bad = { lines: [{ ...good.lines[0], requestsPerMonth: "lots" }] };
    expect(parseIntake(JSON.stringify(bad))).toBeNull();
  });

  it("rejects absurd numbers and clamps shares", () => {
    const huge = { lines: [{ ...good.lines[0], requestsPerMonth: 1e15 }] };
    expect(parseIntake(JSON.stringify(huge))).toBeNull();
    const shares = { lines: [{ ...good.lines[0], repeatedPrefixShare: 7 }] };
    expect(parseIntake(JSON.stringify(shares))!.lines[0].repeatedPrefixShare).toBe(1);
  });

  it("limits the number of lines", () => {
    const many = { lines: Array.from({ length: 20 }, () => good.lines[0]) };
    expect(parseIntake(JSON.stringify(many))!.lines.length).toBeLessThanOrEqual(MAX_LINES);
  });
});

describe("abuse protection", () => {
  it("limits calls per key and recovers after the window", () => {
    let t = 0;
    const limiter = createLimiter(2, 1000, () => t);
    expect(limiter.check("a").ok).toBe(true);
    expect(limiter.check("a").ok).toBe(true);
    expect(limiter.check("a").ok).toBe(false);
    expect(limiter.check("b").ok).toBe(true);
    t = 1500;
    expect(limiter.check("a").ok).toBe(true);
  });

  it("daily cap stops spending and resets the next day", () => {
    let t = 0;
    const cap = createDailyCap(2, () => t);
    expect(cap.tryConsume()).toBe(true);
    expect(cap.tryConsume()).toBe(true);
    expect(cap.tryConsume()).toBe(false);
    t = 86_400_000 + 1;
    expect(cap.tryConsume()).toBe(true);
  });
});
