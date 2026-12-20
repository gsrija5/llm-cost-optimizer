import { describe, expect, it } from "vitest";
import { analyzeWorkload } from "../src/lib/engine";
import { createRateLimiter, createSpendCap, worstCaseCallCostUsd } from "../src/lib/intake/limits";
import { extractJson, parseIntake } from "../src/lib/intake/parse";
import { SYSTEM_PROMPT } from "../src/lib/intake/prompt";

const good = {
  lines: [
    {
      label: "Support bot",
      modelId: "openai/gpt-4o",
      requestsPerMonth: 40000,
      inputTokens: null,
      outputTokens: null,
      task: "chat",
      quality: null,
      cachedPrefixShare: null,
      batchableShare: 0,
      stated: ["modelId", "requestsPerMonth", "task", "batchableShare"],
    },
    {
      label: "Nightly tagging",
      modelId: null,
      requestsPerMonth: 6000000,
      inputTokens: null,
      outputTokens: null,
      task: "classification",
      quality: null,
      cachedPrefixShare: null,
      batchableShare: 1,
      stated: ["requestsPerMonth", "task", "batchableShare"],
    },
  ],
};

describe("LLM output validation", () => {
  it("accepts valid output, fills gaps with defaults, and marks unstated fields as inferred", () => {
    const r = parseIntake(JSON.stringify(good));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.lines).toHaveLength(2);
    const first = r.lines[0];
    expect(first.modelId).toBe("openai/gpt-4o");
    expect(first.requestsPerMonth).toBe(40000);
    expect(r.inferred[first.id]).toEqual(expect.arrayContaining(["inputTokens", "outputTokens", "quality", "cachedPrefixShare"]));
    expect(r.inferred[first.id]).not.toContain("requestsPerMonth");
    // the second line named no model, so the model is flagged as a guess
    expect(r.inferred[r.lines[1].id]).toContain("modelId");
  });

  it("produces lines the cost engine can run without throwing", () => {
    const r = parseIntake(JSON.stringify(good));
    if (!r.ok) throw new Error("expected ok");
    expect(() => analyzeWorkload(r.lines)).not.toThrow();
  });

  it("tolerates markdown fences and a leading sentence around the JSON", () => {
    const wrapped = "Sure! Here you go:\n```json\n" + JSON.stringify(good) + "\n```";
    expect(parseIntake(wrapped).ok).toBe(true);
    expect(extractJson('x {"a":1} y')).toEqual({ a: 1 });
  });

  it("rejects replies that are not JSON", () => {
    expect(parseIntake("I cannot help with that.")).toEqual({ ok: false, reason: "not_json" });
  });

  it("rejects an invented model id instead of accepting it", () => {
    const bad = structuredClone(good);
    bad.lines[0].modelId = "openai/gpt-99-ultra";
    expect(parseIntake(JSON.stringify(bad))).toEqual({ ok: false, reason: "invalid_output" });
  });

  it("rejects out-of-range numbers, wrong types and unknown enum values", () => {
    for (const mutate of [
      (b: typeof good) => (b.lines[0].batchableShare = 1.7),
      (b: typeof good) => ((b.lines[0] as { requestsPerMonth: unknown }).requestsPerMonth = "40k"),
      (b: typeof good) => ((b.lines[0] as { task: unknown }).task = "poetry"),
      (b: typeof good) => ((b.lines[0] as { requestsPerMonth: unknown }).requestsPerMonth = -5),
    ]) {
      const bad = structuredClone(good);
      mutate(bad);
      const r = parseIntake(JSON.stringify(bad));
      expect(r.ok).toBe(false);
    }
  });

  it("reports an empty result when the model finds no workload", () => {
    expect(parseIntake('{"lines":[]}')).toEqual({ ok: false, reason: "empty" });
  });

  it("keeps every engine model id in the prompt so it cannot drift from the price table", () => {
    expect(SYSTEM_PROMPT).toContain("anthropic/claude-haiku-5-5");
    expect(SYSTEM_PROMPT).toContain("together/glm-5-3-flash");
  });
});

describe("abuse protection", () => {
  it("rate limiter blocks the 9th call in a window and recovers afterwards", () => {
    const lim = createRateLimiter(8, 3_600_000);
    const t = 1_000_000;
    for (let i = 0; i < 8; i++) expect(lim.allow("1.2.3.4", t + i)).toBe(true);
    expect(lim.allow("1.2.3.4", t + 10)).toBe(false);
    expect(lim.allow("5.6.7.8", t + 10)).toBe(true); // other IPs are unaffected
    expect(lim.allow("1.2.3.4", t + 3_600_001 + 8)).toBe(true);
  });

  it("daily spend cap stops spending once reached and resets the next UTC day", () => {
    const cap = createSpendCap(1);
    const day1 = Date.UTC(2026, 11, 20, 12);
    expect(cap.reserve(0.6, day1)).toBe(true);
    expect(cap.reserve(0.6, day1)).toBe(false);
    expect(cap.reserve(0.6, Date.UTC(2026, 11, 21, 0, 1))).toBe(true);
  });

  it("worst-case call cost is tiny, so a $1/day cap allows thousands of calls", () => {
    const c = worstCaseCallCostUsd(1500);
    expect(c).toBeGreaterThan(0);
    expect(c).toBeLessThan(0.005);
  });
});
