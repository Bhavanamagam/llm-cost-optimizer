"use client";
// Put this file at src/components/ShareReport.tsx
// The "Create a shareable link" box shown under the results.

import { useState } from "react";
import type { WorkloadLine } from "@/lib/types";

type State = "idle" | "saving" | "done" | "error";

export default function ShareReport({ lines }: { lines: WorkloadLine[] }) {
  const [state, setState] = useState<State>("idle");
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  async function create() {
    setState("saving");
    setCopied(false);
    setMessage("");
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data: unknown = await res.json().catch(() => null);
      const obj = typeof data === "object" && data !== null ? (data as { id?: unknown; error?: unknown }) : {};
      if (!res.ok || typeof obj.id !== "string") {
        setMessage(typeof obj.error === "string" ? obj.error : "Could not create the link. Please try again.");
        setState("error");
        return;
      }
      setUrl(`${window.location.origin}/report/${obj.id}`);
      setState("done");
    } catch {
      setMessage("Could not reach the server. Please check your connection and try again.");
      setState("error");
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard can be blocked. The link is selectable in the box above.
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900">Share this report</h3>
      <p className="mt-1 text-xs text-gray-600">
        The link shows your usage numbers and savings only. Anyone who has the link can open it.
      </p>

      {state === "done" ? (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={url}
            aria-label="Shareable link"
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-900"
          />
          <button
            type="button"
            onClick={copy}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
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
          onClick={create}
          disabled={state === "saving"}
          className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {state === "saving" ? "Creating link..." : "Create a shareable link"}
        </button>
      )}

      <p role="status" aria-live="polite" className="mt-2 text-sm text-red-700">
        {state === "error" ? message : ""}
      </p>
    </section>
  );
}