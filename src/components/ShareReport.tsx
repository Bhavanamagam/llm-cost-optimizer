"use client";
// Put this file at src/components/ShareReport.tsx (replace the old one)
// Shown under the results: a shareable link, and a form to save the report with an email.
// The email form comes AFTER the results, never before.

import { useId, useState } from "react";
import type { FormEvent } from "react";
import { SPEND_BANDS, SPEND_BAND_LABELS } from "@/lib/lead";
import type { SpendBand } from "@/lib/lead";
import type { WorkloadLine } from "@/lib/types";

type Status = "idle" | "saving" | "done" | "error";

async function postJson(url: string, body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data: unknown = await res.json().catch(() => null);
  return { ok: res.ok, data: typeof data === "object" && data !== null ? (data as Record<string, unknown>) : {} };
}

const errorText = (data: Record<string, unknown>, fallback: string) =>
  typeof data.error === "string" ? data.error : fallback;

export default function ShareReport({
  lines,
  highSavings,
}: {
  lines: WorkloadLine[];
  highSavings: boolean;
}) {
  const uid = useId();
  const [reportId, setReportId] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [linkStatus, setLinkStatus] = useState<Status>("idle");
  const [linkMessage, setLinkMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState<SpendBand | "">("");
  const [wantsCall, setWantsCall] = useState(false);
  const [website, setWebsite] = useState(""); // hidden field that only bots fill
  const [leadStatus, setLeadStatus] = useState<Status>("idle");
  const [leadMessage, setLeadMessage] = useState("");

  // Makes the report if it does not exist yet. Returns its id, or null on failure.
  async function ensureReport(): Promise<string | null> {
    if (reportId) return reportId;
    setLinkStatus("saving");
    setLinkMessage("");
    try {
      const { ok, data } = await postJson("/api/report", { lines });
      if (!ok || typeof data.id !== "string") {
        setLinkMessage(errorText(data, "Could not create the link. Please try again."));
        setLinkStatus("error");
        return null;
      }
      setReportId(data.id);
      setUrl(`${window.location.origin}/report/${data.id}`);
      setLinkStatus("done");
      return data.id;
    } catch {
      setLinkMessage("Could not reach the server. Please check your connection and try again.");
      setLinkStatus("error");
      return null;
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard can be blocked. The link is selectable in the box.
    }
  }

  async function saveEmail(e: FormEvent) {
    e.preventDefault();
    setLeadStatus("saving");
    setLeadMessage("");
    const id = await ensureReport();
    if (!id) {
      setLeadMessage("We could not create your report, so nothing was saved. Please try again.");
      setLeadStatus("error");
      return;
    }
    try {
      const { ok, data } = await postJson("/api/lead", {
        email,
        reportId: id,
        company,
        role,
        spendBand,
        wantsCall: highSavings && wantsCall,
        website,
      });
      if (!ok) {
        setLeadMessage(errorText(data, "Could not save your email. Please try again."));
        setLeadStatus("error");
        return;
      }
      setLeadStatus("done");
    } catch {
      setLeadMessage("Could not reach the server. Please check your connection and try again.");
      setLeadStatus("error");
    }
  }

  const input = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900";
  const button =
    "rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60";

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">Share this report</h3>
        <p className="mt-1 text-xs text-gray-600">
          The link shows your usage numbers and savings only. Anyone who has the link can open it.
        </p>

        {linkStatus === "done" ? (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={url}
              aria-label="Shareable link"
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900"
            />
            <button type="button" onClick={copy} className={button}>
              {copied ? "Copied" : "Copy link"}
            </button>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-gray-300 px-4 py-2 text-center text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              Open
            </a>
          </div>
        ) : (
          <button
            type="button"
            onClick={ensureReport}
            disabled={linkStatus === "saving"}
            className={`mt-3 ${button}`}
          >
            {linkStatus === "saving" ? "Creating link..." : "Create a shareable link"}
          </button>
        )}
        <p role="status" aria-live="polite" className="mt-2 text-sm text-red-700">
          {linkStatus === "error" ? linkMessage : ""}
        </p>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900">Save this report</h3>
        {leadStatus === "done" ? (
          <p role="status" className="mt-2 text-sm text-green-800">
            Saved. We stored your email with this report.
            {highSavings && wantsCall ? " Someone from Meterline may contact you about a call." : ""}
          </p>
        ) : (
          <form onSubmit={saveEmail} className="mt-2 space-y-3">
            <p className="text-xs text-gray-600">
              Leave your email and we keep it with this report so we can follow up. We do not sell it. Only the
              email is required.
            </p>

            <div>
              <label htmlFor={`${uid}-email`} className="text-sm font-medium text-gray-800">
                Email
              </label>
              <input
                id={`${uid}-email`}
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={input}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-company`} className="text-sm font-medium text-gray-800">
                  Company (optional)
                </label>
                <input
                  id={`${uid}-company`}
                  type="text"
                  maxLength={100}
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className={input}
                />
              </div>
              <div>
                <label htmlFor={`${uid}-role`} className="text-sm font-medium text-gray-800">
                  Your role (optional)
                </label>
                <input
                  id={`${uid}-role`}
                  type="text"
                  maxLength={100}
                  autoComplete="organization-title"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={input}
                />
              </div>
            </div>

            <div>
              <label htmlFor={`${uid}-spend`} className="text-sm font-medium text-gray-800">
                Monthly AI API spend (optional)
              </label>
              <select
                id={`${uid}-spend`}
                value={spendBand}
                onChange={(e) => setSpendBand(e.target.value as SpendBand | "")}
                className={input}
              >
                <option value="">Prefer not to say</option>
                {SPEND_BANDS.map((b) => (
                  <option key={b} value={b}>
                    {SPEND_BAND_LABELS[b]}
                  </option>
                ))}
              </select>
            </div>

            {highSavings ? (
              <label className="flex items-start gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-900">
                <input
                  type="checkbox"
                  checked={wantsCall}
                  onChange={(e) => setWantsCall(e.target.checked)}
                  className="mt-1"
                />
                <span>
                  Your savings are large. I would like a short call with Meterline about committed capacity.
                </span>
              </label>
            ) : null}

            {/* Hidden from people. Bots that fill every field give themselves away. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor={`${uid}-website`}>Leave this empty</label>
              <input
                id={`${uid}-website`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <button type="submit" disabled={leadStatus === "saving"} className={button}>
              {leadStatus === "saving" ? "Saving..." : "Save my report"}
            </button>
            <p role="status" aria-live="polite" className="text-sm text-red-700">
              {leadStatus === "error" ? leadMessage : ""}
            </p>
          </form>
        )}
      </section>
    </div>
  );
}
