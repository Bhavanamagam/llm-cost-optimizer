// Put this file at src/lib/lead.ts
// Validation for the "save this report" email form. Pure code, easy to test.

import { isValidReportId } from "./report";

export const SPEND_BANDS = ["under_100", "100_to_1k", "1k_to_10k", "over_10k", "not_sure"] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];

export const SPEND_BAND_LABELS: Record<SpendBand, string> = {
  under_100: "Under $100",
  "100_to_1k": "$100 to $1,000",
  "1k_to_10k": "$1,000 to $10,000",
  over_10k: "Over $10,000",
  not_sure: "Not sure",
};

export interface Lead {
  email: string;
  reportId: string;
  company: string | null;
  role: string | null;
  spendBand: SpendBand | null;
  wantsCall: boolean;
}

export type LeadResult =
  | { ok: true; lead: Lead }
  | { ok: false; error: string; honeypot?: boolean };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Trims, removes control characters, limits the length. Empty becomes null.
function clean(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  return text === "" ? null : text;
}

export function parseLead(raw: unknown): LeadResult {
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, error: "Please check the form and try again." };
  }
  const r = raw as Record<string, unknown>;

  // A hidden field that real people never fill. If it has text, a bot did it.
  if (typeof r.website === "string" && r.website.trim() !== "") {
    return { ok: false, error: "", honeypot: true };
  }

  const email = typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  if (email === "" || email.length > 254 || !EMAIL_PATTERN.test(email) || email.includes("..")) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!isValidReportId(r.reportId)) {
    return { ok: false, error: "Please create the report first." };
  }

  const spendBand = SPEND_BANDS.find((b) => b === r.spendBand) ?? null;
  return {
    ok: true,
    lead: {
      email,
      reportId: r.reportId,
      company: clean(r.company, 100),
      role: clean(r.role, 100),
      spendBand,
      wantsCall: r.wantsCall === true,
    },
  };
}