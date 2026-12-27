// Put this file at src/lib/lead.test.ts. Run with: npx vitest run
import { describe, expect, it } from "vitest";
import { parseLead } from "./lead";

const good = { email: "Dev@Example.com ", reportId: "abcdefghij" };

describe("email capture validation", () => {
  it("accepts a valid email, trims it and lowercases it", () => {
    const r = parseLead(good);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lead.email).toBe("dev@example.com");
  });

  it("rejects emails that are not emails", () => {
    for (const email of ["", "nope", "a@b", "a b@c.com", "a@@b.com", "a@b..com", `${"x".repeat(260)}@a.com`]) {
      expect(parseLead({ ...good, email }).ok).toBe(false);
    }
  });

  it("rejects a missing or malformed report id", () => {
    expect(parseLead({ email: "a@b.com" }).ok).toBe(false);
    expect(parseLead({ email: "a@b.com", reportId: "x&y=1" }).ok).toBe(false);
  });

  it("silently flags a bot that fills the hidden field", () => {
    const r = parseLead({ ...good, website: "http://spam.example" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.honeypot).toBe(true);
  });

  it("cleans optional fields: trims, limits length, drops control characters", () => {
    const r = parseLead({ ...good, company: `  Acme\u0000  Inc ${"x".repeat(300)}`, role: "   " });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lead.company!.startsWith("Acme Inc")).toBe(true);
      expect(r.lead.company!.length).toBeLessThanOrEqual(100);
      expect(r.lead.role).toBeNull();
    }
  });

  it("keeps only known spend bands, and wants a call only when exactly true", () => {
    const ok = parseLead({ ...good, spendBand: "1k_to_10k", wantsCall: true });
    const bad = parseLead({ ...good, spendBand: "a million", wantsCall: "yes" });
    expect(ok.ok && ok.lead.spendBand).toBe("1k_to_10k");
    expect(ok.ok && ok.lead.wantsCall).toBe(true);
    expect(bad.ok && bad.lead.spendBand).toBeNull();
    expect(bad.ok && bad.lead.wantsCall).toBe(false);
  });
});
