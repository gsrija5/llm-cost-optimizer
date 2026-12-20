import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeWorkload } from "../src/lib/engine";
import { ContactSchema } from "../src/lib/reports/contact";
import { buildReportEmail, escapeHtml } from "../src/lib/reports/email";
import { newReportId, REPORT_ID_PATTERN } from "../src/lib/reports/id";
import { toPublicReport } from "../src/lib/reports/public";
import { fetchReport } from "../src/lib/reports/store";
import { newLine } from "../src/lib/workload-form";

const sample = () =>
  analyzeWorkload([newLine({ id: "a", label: "Acme secret support bot", requestsPerMonth: 50_000, inputTokens: 2000 })]);

describe("shareable report privacy", () => {
  it("strips free-text labels (often company names) from the public version but keeps the numbers", () => {
    const full = sample();
    const pub = toPublicReport(full);
    expect(JSON.stringify(pub)).not.toContain("Acme");
    expect(pub.lines[0].line.label).toBe("");
    expect(pub.annualSavings).toBe(full.annualSavings);
    expect(pub.lines[0].line.modelId).toBe(full.lines[0].line.modelId);
  });

  it("does not mutate the original report while stripping", () => {
    const full = sample();
    toPublicReport(full);
    expect(full.lines[0].line.label).toBe("Acme secret support bot");
  });

  it("generates unguessable, URL-safe, unique ids that match the validator", () => {
    const ids = new Set(Array.from({ length: 500 }, newReportId));
    expect(ids.size).toBe(500);
    for (const id of ids) expect(id).toMatch(REPORT_ID_PATTERN);
  });
});

describe("lead form validation", () => {
  it("accepts a normal submission and normalises the email", () => {
    const r = ContactSchema.safeParse({ email: "  Jane@Example.COM ", company: "Acme", spendBand: "1k_10k", wantsCall: true });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.email).toBe("jane@example.com");
      expect(r.data.wantsCall).toBe(true);
      expect(r.data.priceAlert).toBe(false);
    }
  });

  it("treats an empty email as 'share link only' and rejects malformed ones", () => {
    const empty = ContactSchema.safeParse({ email: "" });
    expect(empty.success && empty.data.email).toBeUndefined();
    expect(ContactSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
    expect(ContactSchema.safeParse({ email: "a@b" }).success).toBe(false);
  });

  it("caps field lengths and rejects unknown spend bands", () => {
    expect(ContactSchema.safeParse({ company: "x".repeat(81) }).success).toBe(false);
    expect(ContactSchema.safeParse({ role: "y".repeat(81) }).success).toBe(false);
    expect(ContactSchema.safeParse({ spendBand: "a million" }).success).toBe(false);
    expect(ContactSchema.safeParse({ email: `${"a".repeat(250)}@example.com` }).success).toBe(false);
  });

  it("keeps the honeypot value so the API can detect bots", () => {
    const r = ContactSchema.safeParse({ website: "http://spam.example" });
    expect(r.success && r.data.website).toBe("http://spam.example");
  });
});

describe("report email and storage safety", () => {
  it("escapes HTML in everything that goes into the email", () => {
    expect(escapeHtml(`<script>"x"&'y'</script>`)).toBe("&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;");
    const mail = buildReportEmail('https://x.test/r/abc"><img src=x>', sample());
    expect(mail.html).not.toContain('"><img');
    expect(mail.text).toContain("https://x.test/r/abc");
    expect(mail.subject).toMatch(/\$[\d,]+ a year/);
  });

  describe("fetchReport", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    });

    it("rejects malformed ids without making any network request", async () => {
      vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
      vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "k");
      const spy = vi.fn();
      vi.stubGlobal("fetch", spy);
      for (const bad of ["../etc", "a b", "id&select=*", "x".repeat(40), "short", ""]) {
        expect(await fetchReport(bad)).toBeNull();
      }
      expect(spy).not.toHaveBeenCalled();
    });

    it("returns null when storage is not configured", async () => {
      vi.stubEnv("SUPABASE_URL", "");
      vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
      expect(await fetchReport("abcdefghijkl")).toBeNull();
    });
  });
});
