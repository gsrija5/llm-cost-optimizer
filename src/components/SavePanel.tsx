"use client";

import { useState } from "react";
import type { Verdict, WorkloadLine } from "@/lib/engine";
import { SPEND_BANDS, SPEND_BAND_LABELS, type SpendBand } from "@/lib/reports/contact";

const MESSAGES: Record<string, string> = {
  disabled: "Saving is not switched on for this deployment yet.",
  rate_limited: "You have saved a few reports already. Please try again in a while.",
  bad_contact: "Please check the email address and try again.",
  bad_lines: "Something in the workload is invalid. Fix the form and calculate again.",
  too_large: "That workload is too large to save.",
  storage_error: "We could not save the report right now. Please try again in a moment.",
};
const field =
  "w-full rounded border border-gray-500/60 bg-transparent px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500";

interface Saved { url: string; emailSent: boolean; asked: boolean }

export default function SavePanel({ lines, verdict }: { lines: WorkloadLine[]; verdict: Verdict }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState<SpendBand | "">("");
  const [wantsCall, setWantsCall] = useState(false);
  const [priceAlert, setPriceAlert] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [copied, setCopied] = useState(false);

  async function save(withEmail: boolean) {
    if (busy) return;
    if (withEmail && !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setMessage("Please enter a valid email address, or choose “Just get a share link”.");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines,
          contact: {
            email: withEmail ? email.trim() : "",
            company: withEmail ? company : "",
            role: withEmail ? role : "",
            spendBand: withEmail && band ? band : undefined,
            wantsCall: withEmail && wantsCall,
            priceAlert: withEmail && priceAlert,
            website,
          },
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await res.json()) as { ok: boolean; code?: string; url?: string; emailSent?: boolean };
      if (data.ok && data.url) setSaved({ url: data.url, emailSent: !!data.emailSent, asked: withEmail });
      else setMessage(MESSAGES[data.code ?? ""] ?? "Something went wrong. Please try again.");
    } catch {
      setMessage("We could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setMessage("Copy failed. Select the link and copy it by hand.");
    }
  }

  if (saved) {
    const tweet = `https://x.com/intent/post?text=${encodeURIComponent("I checked how much of our LLM bill is avoidable:")}&url=${encodeURIComponent(saved.url)}`;
    return (
      <section aria-labelledby="saved-heading" className="rounded-lg border-2 border-emerald-600 bg-emerald-600/10 p-5">
        <h2 id="saved-heading" className="text-lg font-semibold">Your report has its own link</h2>
        {saved.asked && (
          <p className="mt-1 text-sm" role="status">
            {saved.emailSent ? "We emailed you the link." : "We saved your details, but the email could not be sent. Use the link below."}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <label htmlFor="share-url" className="sr-only">Share link</label>
          <input id="share-url" readOnly value={saved.url} onFocus={(e) => e.currentTarget.select()} className={`${field} flex-1`} />
          <button type="button" onClick={() => copy(saved.url)} className="rounded border border-gray-500/60 px-4 py-2 text-sm hover:bg-gray-500/10">
            {copied ? "Copied" : "Copy link"}
          </button>
          <a href={tweet} target="_blank" rel="noopener noreferrer" className="rounded border border-gray-500/60 px-4 py-2 text-sm hover:bg-gray-500/10">
            Share on X
          </a>
        </div>
        <p className="mt-2 text-xs opacity-80">The shared page shows models, volumes and savings only.</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="save-heading" className="rounded-lg border border-gray-500/40 bg-gray-500/5 p-5">
      <h2 id="save-heading" className="text-lg font-semibold">Save this report and get a shareable link</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="save-email" className="mb-1 block text-sm">Email (to send you the report)</label>
          <input id="save-email" type="email" autoComplete="email" maxLength={254} value={email}
            onChange={(e) => setEmail(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="save-company" className="mb-1 block text-sm">Company (optional)</label>
          <input id="save-company" maxLength={80} value={company} onChange={(e) => setCompany(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="save-role" className="mb-1 block text-sm">Role (optional)</label>
          <input id="save-role" maxLength={80} value={role} onChange={(e) => setRole(e.target.value)} className={field} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="save-band" className="mb-1 block text-sm">Monthly LLM spend (optional)</label>
          <select id="save-band" value={band} onChange={(e) => setBand(e.target.value as SpendBand | "")} className={field}>
            <option value="" className="text-black">Prefer not to say</option>
            {SPEND_BANDS.map((b) => <option key={b} value={b} className="text-black">{SPEND_BAND_LABELS[b]}</option>)}
          </select>
        </div>
        {verdict === "meterline" && (
          <label className="flex items-start gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={wantsCall} onChange={(e) => setWantsCall(e.target.checked)} className="mt-1" />
            <span>Yes, I would like a call with Meterline about capturing these savings.</span>
          </label>
        )}
        {verdict === "efficient" && (
          <label className="flex items-start gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={priceAlert} onChange={(e) => setPriceAlert(e.target.checked)} className="mt-1" />
            <span>Tell me when prices drop for my stack.</span>
          </label>
        )}
        {/* Honeypot: invisible to people, filled in by bots. */}
        <div aria-hidden="true" className="absolute left-[-9999px]">
          <label htmlFor="save-website">Website</label>
          <input id="save-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={busy} onClick={() => save(true)}
          className="rounded bg-emerald-700 px-5 py-2 font-medium text-white hover:bg-emerald-800 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
          {busy ? "Saving…" : "Email me the report"}
        </button>
        <button type="button" disabled={busy} onClick={() => save(false)}
          className="rounded border border-gray-500/60 px-4 py-2 text-sm hover:bg-gray-500/10 disabled:opacity-50">
          Just get a share link
        </button>
      </div>
      {message && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{message}</p>}
      <p className="mt-3 text-xs opacity-70">
        We store your email and details to send the report and, only if you ticked a box, to follow up. The public link never shows your email or company name.
      </p>
    </section>
  );
}
