import type { WorkloadReport } from "../engine";
import { REPORT_ID_PATTERN } from "./id";
import type { Contact } from "./contact";

/** Minimal Supabase REST client. Server-only: uses the service-role key, which must never reach the browser. */
function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export const storageConfigured = () => config() !== null;

function headers(key: string) {
  return { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" };
}

export async function insertReport(id: string, report: WorkloadReport): Promise<void> {
  const c = config();
  if (!c) throw new Error("storage not configured");
  const res = await fetch(`${c.url}/rest/v1/reports`, {
    method: "POST",
    headers: { ...headers(c.key), prefer: "return=minimal" },
    body: JSON.stringify({ id, report }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`insert report failed: ${res.status}`);
}

export async function insertLead(reportId: string, contact: Contact & { email: string }): Promise<void> {
  const c = config();
  if (!c) throw new Error("storage not configured");
  const res = await fetch(`${c.url}/rest/v1/leads`, {
    method: "POST",
    headers: { ...headers(c.key), prefer: "return=minimal" },
    body: JSON.stringify({
      report_id: reportId,
      email: contact.email,
      company: contact.company ?? null,
      role: contact.role ?? null,
      spend_band: contact.spendBand ?? null,
      wants_call: contact.wantsCall,
      price_alert: contact.priceAlert,
    }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`insert lead failed: ${res.status}`);
}

/** Returns null when the id is malformed or not found. Throws on infrastructure errors. */
export async function fetchReport(id: string): Promise<WorkloadReport | null> {
  if (!REPORT_ID_PATTERN.test(id)) return null; // also keeps odd characters out of the query string
  const c = config();
  if (!c) return null;
  const res = await fetch(`${c.url}/rest/v1/reports?id=eq.${id}&select=report&limit=1`, {
    headers: headers(c.key),
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`fetch report failed: ${res.status}`);
  const rows = (await res.json()) as { report: WorkloadReport }[];
  return rows[0]?.report ?? null;
}
