// Put this file at src/lib/report.ts
// Pure helpers for shareable reports: ids, validation, and the headline text.
// A saved report holds ONLY the usage numbers. No email, no company, no name.

import { analyseWorkloadWithinProvider } from "./engine";
import { MODELS } from "./prices";
import { TIERS } from "./tiers";
import type { WorkloadLine } from "./types";
import { formatUsd, sanitizeLine, validateLine } from "./workload";

export const MAX_REPORT_LINES = 8;
export const REPORT_ID_LENGTH = 10;

// 32 characters (no l, o, 0 or 1, which are easy to mix up when reading a link).
// 256 divides evenly by 32, so every character is equally likely.
const ID_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
const ID_PATTERN = new RegExp(`^[${ID_ALPHABET}]{${REPORT_ID_LENGTH}}$`);

export function generateReportId(): string {
  const bytes = new Uint8Array(REPORT_ID_LENGTH);
  crypto.getRandomValues(bytes);
  let id = "";
  for (const b of bytes) id += ID_ALPHABET[b % ID_ALPHABET.length];
  return id;
}

export function isValidReportId(id: unknown): id is string {
  return typeof id === "string" && ID_PATTERN.test(id);
}

// Turns unknown data (from a request or from the database) into safe lines.
// Returns null if anything is wrong, so we never save or show half-valid data.
export function parseReportLines(raw: unknown): WorkloadLine[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_REPORT_LINES) return null;
  const lines: WorkloadLine[] = [];
  for (const item of raw) {
    const line = sanitizeLine(item);
    if (!line || validateLine(line).length > 0) return null;
    // Sanity limits so absurd numbers cannot be stored or shown.
    if (line.requestsPerMonth > 10_000_000_000) return null;
    if (line.avgInputTokens > 2_000_000 || line.avgOutputTokens > 1_000_000) return null;
    // sanitizeLine keeps only the known fields, so nothing extra is carried over.
    lines.push({ ...line, id: `line${lines.length + 1}` });
  }
  return lines;
}

export interface ReportSummary {
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
}

// Always recomputed on the server from the lines. We never trust numbers from a browser.
export function summariseLines(lines: WorkloadLine[]): ReportSummary {
  const a = analyseWorkloadWithinProvider(lines, MODELS, TIERS);
  return {
    currentMonthly: a.currentMonthly,
    optimisedMonthly: a.optimisedMonthly,
    monthlySavings: a.monthlySavings,
    annualSavings: a.annualSavings,
  };
}

// The text for the link preview image and page title. Follows the honesty rule:
// under $50 a month we say "already efficient" instead of showing a tiny saving.
export function headline(s: ReportSummary): { title: string; detail: string } {
  if (s.monthlySavings < 50) {
    return {
      title: "Already running efficiently",
      detail: `About ${formatUsd(s.currentMonthly)} a month on AI APIs, with little left to save.`,
    };
  }
  return {
    title: `Could save ${formatUsd(s.annualSavings)} a year`,
    detail: `From ${formatUsd(s.currentMonthly)} to ${formatUsd(s.optimisedMonthly)} a month on AI APIs.`,
  };
}