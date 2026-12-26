"use client";
// Put this file at src/components/IntakeBox.tsx

import { useState } from "react";
import { MAX_INPUT_CHARS } from "@/lib/intake";
import type { IntakeResult } from "@/lib/intake";

const EXAMPLE = "40k support chats a month, plus 200k tickets tagged nightly";

export default function IntakeBox({ onResult }: { onResult: (result: IntakeResult) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(15_000),
      });
      const data: { result?: IntakeResult; error?: string } = await res.json();
      if (!res.ok || !data.result) {
        setMessage(data.error ?? "Something went wrong. Please use the form below.");
      } else {
        onResult(data.result);
        const n = data.result.lines.length;
        setMessage(
          `Filled in ${n} workload${n === 1 ? "" : "s"}. Please check the values marked "guessed" below.` +
            (data.result.note ? ` ${data.result.note}` : ""),
        );
      }
    } catch {
      setMessage("The AI helper could not be reached. Please use the form below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4">
      <h2 className="text-sm font-semibold text-blue-900">Describe your usage in plain English</h2>
      <p className="mt-1 text-xs text-blue-800">
        Example: &ldquo;{EXAMPLE}&rdquo;. An AI reads this and fills the form for you. You can edit everything
        before any numbers are calculated.
      </p>
      <textarea
        className="mt-3 w-full rounded-md border border-blue-300 bg-white p-3 text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
        rows={3}
        maxLength={MAX_INPUT_CHARS}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={EXAMPLE}
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-blue-800">
          {text.length}/{MAX_INPUT_CHARS}
        </span>
        <button
          type="button"
          onClick={submit}
          disabled={busy || text.trim().length === 0}
          className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {busy ? "Reading..." : "Fill the form"}
        </button>
      </div>
      {message ? (
        <p className="mt-3 text-sm text-gray-800" role="status">
          {message}
        </p>
      ) : null}
    </section>
  );
}
