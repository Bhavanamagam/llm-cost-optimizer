// Put this file at src/lib/supabase.ts
// Server-only helpers that talk to the Supabase database over its plain web API.
// The secret key stays on the server. It is never sent to the browser.

import type { Lead } from "./lead";
import { isValidReportId, parseReportLines, summariseLines } from "./report";
import type { ReportSummary } from "./report";
import type { WorkloadLine } from "./types";

const TIMEOUT_MS = 8_000;

function config(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  return url && key ? { url, key } : null;
}

export function storeIsConfigured(): boolean {
  return config() !== null;
}

export interface StoredReport {
  id: string;
  createdAt: string;
  lines: WorkloadLine[];
  summary: ReportSummary;
}

export async function insertReport(
  id: string,
  lines: WorkloadLine[],
  summary: ReportSummary,
): Promise<boolean> {
  const c = config();
  if (!c) return false;
  try {
    const res = await fetch(`${c.url}/rest/v1/reports`, {
      method: "POST",
      headers: { apikey: c.key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        id,
        lines,
        current_monthly: summary.currentMonthly,
        optimised_monthly: summary.optimisedMonthly,
        annual_savings: summary.annualSavings,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error("Saving report failed with status", res.status, detail);
    }
    return res.ok;
  } catch (error) {
    console.error("Saving report failed:", error instanceof Error ? error.name : "unknown error");
    return false;
  }
}

// Returns null when the report does not exist or the store cannot be reached.
export async function fetchReport(id: string): Promise<StoredReport | null> {
  const c = config();
  if (!c || !isValidReportId(id)) return null;
  try {
    const res = await fetch(
      `${c.url}/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=id,created_at,lines&limit=1`,
      {
        headers: { apikey: c.key, Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error("Reading report failed with status", res.status, detail);
      return null;
    }
    const rows: unknown = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const row = rows[0] as { id?: unknown; created_at?: unknown; lines?: unknown };
    // Re-validate what came out of the database, and recompute the numbers.
    const lines = parseReportLines(row.lines);
    if (!lines || typeof row.created_at !== "string") return null;
    return { id, createdAt: row.created_at, lines, summary: summariseLines(lines) };
  } catch (error) {
    console.error("Reading report failed:", error instanceof Error ? error.name : "unknown error");
    return null;
  }
}

// Saves an email next to a report. "duplicate" means the same email already saved
// the same report, which we treat as success.
export async function insertLead(lead: Lead): Promise<"saved" | "duplicate" | "error"> {
  const c = config();
  if (!c) return "error";
  try {
    const res = await fetch(`${c.url}/rest/v1/leads`, {
      method: "POST",
      headers: { apikey: c.key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({
        email: lead.email,
        report_id: lead.reportId,
        company: lead.company,
        role: lead.role,
        spend_band: lead.spendBand,
        wants_call: lead.wantsCall,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) return "saved";
    if (res.status === 409) return "duplicate";
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    console.error("Saving lead failed with status", res.status, detail);
    return "error";
  } catch (error) {
    console.error("Saving lead failed:", error instanceof Error ? error.name : "unknown error");
    return "error";
  }
}
