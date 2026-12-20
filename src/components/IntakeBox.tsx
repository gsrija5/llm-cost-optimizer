"use client";

import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine";
import { MAX_INPUT_CHARS, type FieldName } from "@/lib/intake/schema";

export interface IntakeSuccess {
  lines: WorkloadLine[];
  inferred: Record<string, FieldName[]>;
}

const MESSAGES: Record<string, string> = {
  too_long: `That description is too long. Keep it under ${MAX_INPUT_CHARS} characters.`,
  rate_limited: "You have used the AI helper a few times already. Please try again later, or fill in the form below.",
  cap_reached: "The AI helper is paused for today. Fill in the form below, it gives the same results.",
  disabled: "The AI helper is switched off right now. Fill in the form below, it gives the same results.",
  empty: "I could not find an LLM workload in that text. Try mentioning the model, how many requests, and what the task is.",
  not_json: "The AI helper returned something I could not read. Please fill in the form below.",
  invalid_output: "The AI helper returned something I could not trust. Please fill in the form below.",
  upstream_error: "The AI helper did not respond in time. Please fill in the form below, it works without it.",
  bad_request: "Please type a short description first.",
};
const NETWORK_FALLBACK = "The AI helper is unavailable right now. Please fill in the form below, it works without it.";

export default function IntakeBox({ onResult }: { onResult: (r: IntakeSuccess) => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    if (!text.trim() || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await res.json()) as { ok: boolean; code?: string } & Partial<IntakeSuccess>;
      if (data.ok && data.lines && data.inferred) {
        onResult({ lines: data.lines, inferred: data.inferred });
        setMessage("Done. Review the filled-in form below. Values marked “AI estimate” were guessed, so please check them.");
      } else {
        setMessage(MESSAGES[data.code ?? ""] ?? NETWORK_FALLBACK);
      }
    } catch {
      setMessage(NETWORK_FALLBACK);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="intake-heading" className="mb-8 rounded-lg border border-gray-500/40 bg-gray-500/5 p-4 sm:p-5">
      <h2 id="intake-heading" className="text-base font-semibold">Describe it in your own words (optional)</h2>
      <p className="mt-1 text-sm opacity-80">
        We use an AI model only to fill in the form below. You review everything before any cost is calculated, and the math itself uses no AI.
      </p>
      <label htmlFor="intake-text" className="sr-only">Describe your LLM workload</label>
      <textarea id="intake-text" rows={4} maxLength={MAX_INPUT_CHARS} value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        className="mt-3 w-full rounded border border-gray-500/60 bg-transparent px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="button" onClick={run} disabled={busy || !text.trim()}
          className="rounded bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
          {busy ? "Reading…" : "Fill the form for me"}
        </button>
        <span className="text-xs opacity-70">{text.length}/{MAX_INPUT_CHARS}</span>
      </div>
      {message && <p role="status" className="mt-3 text-sm">{message}</p>}
    </section>
  );
}
