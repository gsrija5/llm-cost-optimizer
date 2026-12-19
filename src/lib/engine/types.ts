export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

/** 1 = frontier, 2 = strong/production-grade, 3 = economy, 4 = not suitable for the task. */
export type Tier = 1 | 2 | 3 | 4;

export type ModelClass = "flagship" | "mid" | "small";

export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Mistral"
  | "DeepSeek"
  | "Open-weight (Together AI)";

/** USD per 1M tokens. */
export interface PriceSet {
  input: number;
  output: number;
  /** Price of a cache hit on input tokens. */
  cachedInput: number;
  /** Price of writing the prefix to cache. Falls back to `input` when the provider charges no premium. */
  cacheWrite?: number;
}

export interface ModelSpec {
  id: string;
  provider: Provider;
  name: string;
  class: ModelClass;
  /** Legacy models can be a user's *current* model but are never recommended. */
  legacy?: boolean;
  /** Tokens this model's tokenizer produces for the same text, relative to a 1.0 baseline. */
  tokenizerFactor: number;
  standard: PriceSet;
  /** Price when the request runs in the provider's async/batch (or off-peak) mode. */
  batch: PriceSet;
  tiers: Record<TaskType, Tier>;
  /** Key into PRICING_SOURCES.md */
  sourceUrl: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that is a repeated prefix. */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24 hours. */
  batchableShare: number;
}

export type LeverKey = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface LeverStep {
  lever: LeverKey;
  label: string;
  before: number;
  after: number;
  saving: number;
  note: string;
}

export interface OptionRow {
  modelId: string;
  provider: Provider;
  name: string;
  monthlyCost: number;
  tier: Tier;
  isCurrent: boolean;
  tradeoff: string;
}

export interface LineReport {
  line: WorkloadLine;
  currentCost: number;
  recommendedModelId: string;
  routing: { share: number; targetModelId: string } | null;
  steps: LeverStep[];
  /** Cost after every lever except the committed-capacity discount. */
  optimisedBeforeCommit: number;
  optimisedCost: number;
  monthlySavings: number;
  reason: string;
  options: OptionRow[];
  notes: string[];
}

export type Verdict = "meterline" | "standard" | "efficient";

export interface WorkloadReport {
  lines: LineReport[];
  currentMonthly: number;
  optimisedMonthly: number;
  optimisedBeforeCommitMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: Record<LeverKey, number>;
  verdict: Verdict;
}
