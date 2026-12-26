// Saves a report and returns its id. The numbers are recomputed here on the server.

import { NextResponse } from "next/server";
import { generateReportId, parseReportLines, summariseLines } from "@/lib/report";
import { createDailyCap, createLimiter } from "@/lib/ratelimit";
import { insertReport, storeIsConfigured } from "@/lib/supabase";
import type { WorkloadLine } from "@/lib/types";

const ipLimiter = createLimiter(10, 60_000); // 10 reports per minute per IP
const dailyCap = createDailyCap(500); // at most 500 reports a day in total
const MAX_BODY_CHARS = 20_000;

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

  let lines: WorkloadLine[] | null = null;
  try {
    const body: unknown = JSON.parse(raw);
    lines = parseReportLines(
      typeof body === "object" && body !== null ? (body as { lines?: unknown }).lines : null,
    );
  } catch {
    // Bad JSON is handled by the check below.
  }
  if (!lines) return fail("Please check your numbers and try again.", 400);

  if (!storeIsConfigured()) return fail("Sharing is not set up right now.", 503);
  if (!dailyCap.tryConsume()) return fail("Sharing has reached its daily limit. Please try tomorrow.", 503);

  const id = generateReportId();
  const saved = await insertReport(id, lines, summariseLines(lines));
  if (!saved) return fail("Could not save the report. Please try again.", 502);
  return NextResponse.json({ id });
}