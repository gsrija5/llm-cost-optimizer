import { analyzeWorkload } from "@/lib/engine";
import { createRateLimiter } from "@/lib/intake/limits";
import { ContactSchema } from "@/lib/reports/contact";
import { sendReportEmail } from "@/lib/reports/email";
import { newReportId } from "@/lib/reports/id";
import { toPublicReport } from "@/lib/reports/public";
import { insertLead, insertReport, storageConfigured } from "@/lib/reports/store";
import { siteUrl } from "@/lib/site";
import { lineProblems, sanitizeLines } from "@/lib/workload-form";


const limiter = createRateLimiter(6, 60 * 60 * 1000); // 6 saves per IP per hour
const fail = (code: string, status: number) => Response.json({ ok: false, code }, { status });

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  if (!storageConfigured()) return fail("disabled", 503);
  if (Number(req.headers.get("content-length") ?? 0) > 40_000) return fail("too_large", 413);

  let body: { lines?: unknown; contact?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return fail("bad_request", 400);
  }

  const contact = ContactSchema.safeParse(body.contact ?? {});
  if (!contact.success) return fail("bad_contact", 400);
  // Honeypot: pretend it worked so bots learn nothing, but store nothing.
  if (contact.data.website) return Response.json({ ok: true, id: "ignored", url: siteUrl(), emailSent: false });

  const lines = sanitizeLines(body.lines);
  if (!lines || lines.flatMap(lineProblems).length > 0) return fail("bad_lines", 400);

  if (!limiter.allow(clientIp(req))) return fail("rate_limited", 429);

  // Never trust numbers from the browser: recompute from the lines with the deterministic engine.
  const report = toPublicReport(analyzeWorkload(lines));
  const id = newReportId();
  try {
    await insertReport(id, report);
  } catch {
    return fail("storage_error", 502);
  }

  const url = `${siteUrl()}/r/${id}`;
  let emailSent = false;
  const email = contact.data.email;
  if (email) {
    try {
      await insertLead(id, { ...contact.data, email });
      emailSent = await sendReportEmail(email, url, report);
    } catch {
      // The report exists and the link works; losing the lead row is better than failing the visitor.
    }
  }
  return Response.json({ ok: true, id, url, emailSent });
}
