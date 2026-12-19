import type { ModelSpec, PriceSet, Tier, TaskType } from "./types";

/** Prices checked 2026-12-18. Every row traces to PRICING_SOURCES.md. USD per 1M tokens. */

const t = (
  chat: Tier,
  classification: Tier,
  summarisation: Tier,
  code: Tier,
  rag: Tier,
  agentic: Tier,
): Record<TaskType, Tier> => ({ chat, classification, summarisation, code, rag, agentic });

const FLAGSHIP = t(1, 1, 1, 1, 1, 1);
const STRONG = t(2, 2, 2, 2, 2, 2);
const SMALL = t(3, 2, 3, 3, 3, 4);

/** Providers that publish a flat 50% batch discount on every price column. */
const half = (p: PriceSet): PriceSet => ({
  input: p.input / 2,
  output: p.output / 2,
  cachedInput: p.cachedInput / 2,
  cacheWrite: p.cacheWrite === undefined ? undefined : p.cacheWrite / 2,
});

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const TOGETHER = "https://docs.together.ai/docs/serverless/models";

// Anthropic: Claude 4.7+ tokenizers produce ~30% more tokens for the same text.
const CLAUDE_TOKENIZER = 1.3;

export const MODELS: ModelSpec[] = [
  // ---------------- OpenAI ----------------
  {
    id: "openai/gpt-6.3-astra",
    provider: "OpenAI",
    name: "GPT-6.3 Astra",
    class: "flagship",
    tokenizerFactor: 1,
    standard: { input: 8, output: 40, cachedInput: 0.4, cacheWrite: 10 },
    batch: { input: 4, output: 20, cachedInput: 0.2, cacheWrite: 5 },
    tiers: FLAGSHIP,
    sourceUrl: OPENAI,
  },
  {
    id: "openai/gpt-6.2-sol",
    provider: "OpenAI",
    name: "GPT-6.2 Sol",
    class: "mid",
    tokenizerFactor: 1,
    standard: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5 },
    batch: { input: 1, output: 5, cachedInput: 0.05, cacheWrite: 1.25 },
    tiers: STRONG,
    sourceUrl: OPENAI,
  },
  {
    id: "openai/gpt-6-luna",
    provider: "OpenAI",
    name: "GPT-6 Luna",
    class: "small",
    tokenizerFactor: 1,
    standard: { input: 0.1, output: 0.5, cachedInput: 0.01, cacheWrite: 0.125 },
    batch: { input: 0.05, output: 0.25, cachedInput: 0.005, cacheWrite: 0.0625 },
    tiers: SMALL,
    sourceUrl: OPENAI,
  },
  // Legacy OpenAI models: selectable as "current", never recommended.
  {
    id: "openai/gpt-4o",
    provider: "OpenAI",
    name: "GPT-4o (legacy)",
    class: "mid",
    legacy: true,
    tokenizerFactor: 1,
    standard: { input: 2.5, output: 10, cachedInput: 1.25 },
    batch: { input: 1.25, output: 5, cachedInput: 1.25 },
    tiers: t(2, 2, 2, 2, 2, 3),
    sourceUrl: OPENAI,
  },
  {
    id: "openai/gpt-4.1",
    provider: "OpenAI",
    name: "GPT-4.1 (legacy)",
    class: "mid",
    legacy: true,
    tokenizerFactor: 1,
    standard: { input: 2, output: 8, cachedInput: 0.5 },
    batch: { input: 1, output: 4, cachedInput: 0.5 },
    tiers: t(2, 2, 2, 2, 2, 3),
    sourceUrl: OPENAI,
  },
  {
    id: "openai/gpt-4o-mini",
    provider: "OpenAI",
    name: "GPT-4o mini (legacy)",
    class: "small",
    legacy: true,
    tokenizerFactor: 1,
    standard: { input: 0.15, output: 0.6, cachedInput: 0.075 },
    batch: { input: 0.075, output: 0.3, cachedInput: 0.075 },
    tiers: t(3, 2, 3, 4, 3, 4),
    sourceUrl: OPENAI,
  },

  // ---------------- Anthropic ----------------
  {
    id: "anthropic/claude-fable-5-2",
    provider: "Anthropic",
    name: "Claude Fable 5.2",
    class: "flagship",
    tokenizerFactor: CLAUDE_TOKENIZER,
    standard: { input: 8, output: 40, cachedInput: 0.2, cacheWrite: 10 },
    batch: half({ input: 8, output: 40, cachedInput: 0.2, cacheWrite: 10 }),
    tiers: FLAGSHIP,
    sourceUrl: ANTHROPIC,
  },
  {
    id: "anthropic/claude-opus-5-5",
    provider: "Anthropic",
    name: "Claude Opus 5.5",
    class: "flagship",
    tokenizerFactor: CLAUDE_TOKENIZER,
    standard: { input: 4, output: 20, cachedInput: 0.2, cacheWrite: 5 },
    batch: half({ input: 4, output: 20, cachedInput: 0.2, cacheWrite: 5 }),
    tiers: FLAGSHIP,
    sourceUrl: ANTHROPIC,
  },
  {
    id: "anthropic/claude-sonnet-5-5",
    provider: "Anthropic",
    name: "Claude Sonnet 5.5",
    class: "mid",
    tokenizerFactor: CLAUDE_TOKENIZER,
    standard: { input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5 },
    batch: half({ input: 2, output: 10, cachedInput: 0.1, cacheWrite: 2.5 }),
    tiers: STRONG,
    sourceUrl: ANTHROPIC,
  },
  {
    id: "anthropic/claude-haiku-5-5",
    provider: "Anthropic",
    name: "Claude Haiku 5.5",
    class: "small",
    tokenizerFactor: CLAUDE_TOKENIZER,
    // Prices for prompts up to 100k tokens; prompts above 100k cost 5x (see PRICING_SOURCES.md).
    standard: { input: 0.1, output: 0.5, cachedInput: 0.01, cacheWrite: 0.125 },
    batch: half({ input: 0.1, output: 0.5, cachedInput: 0.01, cacheWrite: 0.125 }),
    tiers: SMALL,
    sourceUrl: ANTHROPIC,
  },

  // ---------------- Google ----------------
  {
    id: "google/gemini-4-carbon",
    provider: "Google",
    name: "Gemini 4 Carbon",
    class: "flagship",
    tokenizerFactor: 1,
    // Implicit caching only; no cache-write premium until Jan 12, 2027 (1.25x thereafter).
    standard: { input: 4, output: 20, cachedInput: 0.2 },
    batch: { input: 2, output: 10, cachedInput: 0.1 },
    tiers: FLAGSHIP,
    sourceUrl: GOOGLE,
  },
  {
    id: "google/gemini-4-hydrogen",
    provider: "Google",
    name: "Gemini 4 Hydrogen",
    class: "mid",
    tokenizerFactor: 1,
    standard: { input: 1.5, output: 7.5, cachedInput: 0.075 },
    batch: { input: 0.75, output: 3.75, cachedInput: 0.0375 },
    tiers: STRONG,
    sourceUrl: GOOGLE,
  },
  {
    id: "google/gemini-3-5-flash-lite",
    provider: "Google",
    name: "Gemini 3.5 Flash-Lite",
    class: "small",
    tokenizerFactor: 1,
    standard: { input: 0.3, output: 2.5, cachedInput: 0.03 },
    batch: { input: 0.15, output: 1.25, cachedInput: 0.015 },
    tiers: SMALL,
    sourceUrl: GOOGLE,
  },

  // ---------------- Mistral ----------------
  {
    id: "mistral/mistral-large-4",
    provider: "Mistral",
    name: "Mistral Large 4",
    class: "flagship",
    tokenizerFactor: 1,
    standard: { input: 0.7, output: 2.1, cachedInput: 0.07 },
    // 50% batch discount per mistral.ai pricing page; cached price assumed to halve too (verify).
    batch: half({ input: 0.7, output: 2.1, cachedInput: 0.07 }),
    // Mistral's own flagship, but not a frontier-lab top model: conservative tier 2.
    tiers: STRONG,
    sourceUrl: MISTRAL,
  },
  {
    id: "mistral/mistral-5-flash",
    provider: "Mistral",
    name: "Mistral 5 Flash",
    class: "mid",
    tokenizerFactor: 1,
    standard: { input: 0.21, output: 0.6, cachedInput: 0.025 },
    batch: half({ input: 0.21, output: 0.6, cachedInput: 0.025 }),
    tiers: t(2, 2, 2, 3, 2, 3),
    sourceUrl: MISTRAL,
  },
  {
    id: "mistral/mistral-5-nano",
    provider: "Mistral",
    name: "Mistral 5 Nano",
    class: "small",
    tokenizerFactor: 1,
    standard: { input: 0.105, output: 0.3, cachedInput: 0.0125 },
    batch: half({ input: 0.105, output: 0.3, cachedInput: 0.0125 }),
    tiers: SMALL,
    sourceUrl: MISTRAL,
  },

  // ---------------- DeepSeek ----------------
  // "standard" = PEAK price (conservative). "batch" = OFF-PEAK price, which is exactly half and is
  // the DeepSeek equivalent of a deferrable-traffic discount (it has no batch API).
  {
    id: "deepseek/deepseek-v4-pro",
    provider: "DeepSeek",
    name: "DeepSeek V4 Pro",
    class: "flagship",
    tokenizerFactor: 1,
    standard: { input: 1.32, output: 3.96, cachedInput: 0.044 },
    batch: { input: 0.66, output: 1.98, cachedInput: 0.022 },
    tiers: STRONG,
    sourceUrl: DEEPSEEK,
  },
  {
    id: "deepseek/deepseek-flash",
    provider: "DeepSeek",
    name: "DeepSeek V4.1 Flash",
    class: "small",
    tokenizerFactor: 1,
    standard: { input: 0.3, output: 1.2, cachedInput: 0.006 },
    batch: { input: 0.15, output: 0.6, cachedInput: 0.003 },
    tiers: t(3, 2, 3, 3, 3, 3),
    sourceUrl: DEEPSEEK,
  },

  // ---------------- Open-weight, hosted on Together AI ----------------
  {
    id: "together/kimi-k3-1-pro",
    provider: "Open-weight (Together AI)",
    name: "Kimi K3.1 Pro (Together)",
    class: "flagship",
    tokenizerFactor: 1,
    standard: { input: 2, output: 10, cachedInput: 0.2 },
    // Together's 50% batch discount is reported by third parties; not confirmed on the official page.
    batch: half({ input: 2, output: 10, cachedInput: 0.2 }),
    tiers: STRONG,
    sourceUrl: TOGETHER,
  },
  {
    id: "together/glm-5-3",
    provider: "Open-weight (Together AI)",
    name: "GLM-5.3 (Together)",
    class: "mid",
    tokenizerFactor: 1,
    standard: { input: 1.26, output: 3.96, cachedInput: 0.234 },
    batch: half({ input: 1.26, output: 3.96, cachedInput: 0.234 }),
    tiers: t(2, 2, 2, 2, 2, 3),
    sourceUrl: TOGETHER,
  },
  {
    id: "together/glm-5-3-flash",
    provider: "Open-weight (Together AI)",
    name: "GLM-5.3 Flash (Together)",
    class: "small",
    tokenizerFactor: 1,
    standard: { input: 0.15, output: 0.5, cachedInput: 0.03 },
    batch: half({ input: 0.15, output: 0.5, cachedInput: 0.03 }),
    tiers: SMALL,
    sourceUrl: TOGETHER,
  },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelSpec {
  const m = BY_ID.get(id);
  if (!m) throw new Error(`Unknown model id: ${id}`);
  return m;
}
