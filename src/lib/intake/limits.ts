import { getModel } from "../engine";
import { PROMPT_CHARS } from "./prompt";

/** Sliding-window limiter, per key (IP). State is per server instance; see ARCHITECTURE.md. */
export function createRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  return {
    allow(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      return true;
    },
  };
}

/** Daily USD budget (UTC day). reserve() returns false once the next call would exceed the cap. */
export function createSpendCap(capUsd: number) {
  let day = "";
  let spent = 0;
  return {
    reserve(usd: number, now = Date.now()): boolean {
      const today = new Date(now).toISOString().slice(0, 10);
      if (today !== day) {
        day = today;
        spent = 0;
      }
      if (spent + usd > capUsd) return false;
      spent += usd;
      return true;
    },
    spent: () => spent,
  };
}

/** Worst-case cost of one intake call: all input at list price, output at max_tokens. */
export const INTAKE_MAX_OUTPUT_TOKENS = 1200;
export function worstCaseCallCostUsd(inputChars: number, modelId = "anthropic/claude-haiku-5-5"): number {
  const m = getModel(modelId);
  // 3 chars per token is deliberately pessimistic; Claude's tokenizer runs ~30% heavier than others.
  const inputTokens = ((PROMPT_CHARS + inputChars) / 3) * m.tokenizerFactor;
  return (inputTokens * m.standard.input + INTAKE_MAX_OUTPUT_TOKENS * m.standard.output) / 1_000_000;
}
