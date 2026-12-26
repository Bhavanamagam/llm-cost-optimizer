// Put this file at src/app/api/intake/route.ts (create the folders api and intake)
// The ONLY place the AI is called. The API key never leaves the server.

import { NextResponse } from "next/server";
import { MAX_INPUT_CHARS, parseIntake } from "@/lib/intake";
import { SYSTEM_PROMPT, buildUserMessage } from "@/lib/prompts";
import { createDailyCap, createLimiter } from "@/lib/ratelimit";

const ipLimiter = createLimiter(5, 60_000); // 5 calls per minute per IP
const dailyCap = createDailyCap(300); // spend cap: 300 AI calls a day in total
const TIMEOUT_MS = 12_000;

function fail(message: string, status: number, headers?: Record<string, string>) {
  // fallback: true tells the page to show the manual form instead.
  return NextResponse.json({ error: message, fallback: true }, { status, headers });
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const limit = ipLimiter.check(ip);
  if (!limit.ok) {
    return fail("Too many requests. Please wait a minute, or fill in the form below.", 429, {
      "Retry-After": String(limit.retryAfterSec),
    });
  }

  let text = "";
  try {
    const body: unknown = await req.json();
    if (typeof body === "object" && body !== null && typeof (body as { text?: unknown }).text === "string") {
      text = (body as { text: string }).text.trim();
    }
  } catch {
    // Bad JSON: handled by the empty text check below.
  }
  if (!text) return fail("Please describe your AI usage first.", 400);
  if (text.length > MAX_INPUT_CHARS) {
    return fail(`Please keep it under ${MAX_INPUT_CHARS} characters, or use the form below.`, 413);
  }

  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) return fail("The AI helper is not set up. Please use the form below.", 503);

  if (!dailyCap.tryConsume()) {
    return fail("The AI helper has reached its daily limit. Please use the form below.", 503);
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: buildUserMessage(text) }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error("Gemini returned status", res.status, detail);
      return fail("The AI helper had a problem. Please use the form below.", 502);
    }
    const data: unknown = await res.json();
    const raw = (data as { candidates?: { content?: { parts?: { text?: string }[] } }[] })
      .candidates?.[0]?.content?.parts?.[0]?.text;
    const result = typeof raw === "string" ? parseIntake(raw) : null;
    if (!result) {
      return fail("I could not read that. Please add request volumes, or use the form below.", 422);
    }
    return NextResponse.json({ result });
  } catch (error) {
    console.error("Intake failed:", error instanceof Error ? error.name : "unknown error");
    return fail("The AI helper timed out. Please use the form below.", 504);
  }
}