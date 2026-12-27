// Put this file at src/app/api/lead/route.ts (create the folder lead inside api)
// Saves an email next to a report. Asked only after the person has seen their results.

import { NextResponse } from "next/server";
import { parseLead } from "@/lib/lead";
import { createDailyCap, createLimiter } from "@/lib/ratelimit";
import { fetchReport, insertLead, storeIsConfigured } from "@/lib/supabase";

const ipLimiter = createLimiter(3, 60_000); // 3 saves per minute per IP
const dailyCap = createDailyCap(200); // at most 200 saves a day in total
const MAX_BODY_CHARS = 5_000;

function fail(message: string, status: number, headers?: Record<string, string>) {
  return NextResponse.json({ error: message }, { status, headers });
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const limit = ipLimiter.check(ip);
  if (!limit.ok) {
    return fail("Too many requests. Please wait a minute and try again.", 429, {
      "Retry-After": String(limit.retryAfterSec),
    });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_CHARS) return fail("That request is too large.", 413);

  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    // Bad JSON is handled by parseLead below.
  }

  const parsed = parseLead(body);
  // A bot filled the hidden field. Say "saved" so it learns nothing, and store nothing.
  if (!parsed.ok && parsed.honeypot) return NextResponse.json({ saved: true });
  if (!parsed.ok) return fail(parsed.error, 400);

  if (!storeIsConfigured()) return fail("Saving is not set up right now.", 503);
  if (!dailyCap.tryConsume()) return fail("Saving has reached its daily limit. Please try tomorrow.", 503);

  // Only attach an email to a report that really exists.
  const report = await fetchReport(parsed.lead.reportId);
  if (!report) return fail("We could not find that report. Please create the link again.", 404);

  const result = await insertLead(parsed.lead);
  if (result === "error") return fail("Could not save your email. Please try again.", 502);
  return NextResponse.json({ saved: true });
}