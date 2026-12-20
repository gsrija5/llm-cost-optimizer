import { parseIntake } from "@/lib/intake/parse";
import { createRateLimiter, createSpendCap, INTAKE_MAX_OUTPUT_TOKENS, worstCaseCallCostUsd } from "@/lib/intake/limits";
import { SYSTEM_PROMPT } from "@/lib/intake/prompt";
import { MAX_INPUT_CHARS } from "@/lib/intake/schema";

export const runtime = "nodejs";

const limiter = createRateLimiter(8, 60 * 60 * 1000); // 8 calls per IP per hour
const cap = createSpendCap(Number(process.env.INTAKE_DAILY_CAP_USD ?? 1)); // USD per UTC day
const MODEL = process.env.INTAKE_MODEL ?? "claude-haiku-5-5";

type Code = "bad_request" | "too_long" | "rate_limited" | "cap_reached" | "disabled" | "upstream_error" | "not_json" | "invalid_output" | "empty";
const fail = (code: Code, status: number) => Response.json({ ok: false, code }, { status });

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail("disabled", 503);

  if (Number(req.headers.get("content-length") ?? 0) > 8_000) return fail("too_long", 413);
  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
  } catch {
    return fail("bad_request", 400);
  }
  if (!text) return fail("bad_request", 400);
  if (text.length > MAX_INPUT_CHARS) return fail("too_long", 413);

  if (!limiter.allow(clientIp(req))) return fail("rate_limited", 429);
  if (!cap.reserve(worstCaseCallCostUsd(text.length))) return fail("cap_reached", 503);

  let reply = "";
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: INTAKE_MAX_OUTPUT_TOKENS,
        temperature: 0,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: text }],
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return fail("upstream_error", 502);
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    reply = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
  } catch {
    return fail("upstream_error", 504); // timeout or network failure
  }

  const parsed = parseIntake(reply);
  if (!parsed.ok) return fail(parsed.reason, 422);
  return Response.json({ ok: true, lines: parsed.lines, inferred: parsed.inferred });
}
