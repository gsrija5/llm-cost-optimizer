import type { WorkloadReport } from "../engine";

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function buildReportEmail(url: string, report: WorkloadReport): { subject: string; html: string; text: string } {
  const subject = `Your LLM cost report: save about ${usd(report.annualSavings)} a year`;
  const safeUrl = escapeHtml(url);
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;line-height:1.5">
<h1 style="font-size:20px">Your LLM cost report</h1>
<p>Current spend: <strong>${usd(report.currentMonthly)}/month</strong><br>
Optimised spend: <strong>${usd(report.optimisedMonthly)}/month</strong><br>
Potential savings: <strong>${usd(report.annualSavings)}/year</strong></p>
<p><a href="${safeUrl}" style="background:#047857;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Open your full report</a></p>
<p style="font-size:12px;color:#555">These are estimates from published list prices. Test any model change on your own data first. You are getting this email because you asked for a copy of your report.</p>
</div>`;
  const text = `Your LLM cost report\n\nCurrent: ${usd(report.currentMonthly)}/month\nOptimised: ${usd(report.optimisedMonthly)}/month\nPotential savings: ${usd(report.annualSavings)}/year\n\nFull report: ${url}\n\nEstimates from published list prices. Test changes on your own data first.`;
  return { subject, html, text };
}

/** Returns true if Resend accepted the message. Never throws: a failed email must not lose the saved report. */
export async function sendReportEmail(to: string, url: string, report: WorkloadReport): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const { subject, html, text } = buildReportEmail(url, report);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? "LLM Cost Optimizer <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(8_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
