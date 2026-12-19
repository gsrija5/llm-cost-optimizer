import type { QualityRequirement, TaskType } from "./types";

/** Meterline's committed-capacity discount, applied last to the post-lever list-price spend. */
export const COMMITTED_DISCOUNT = 0.2;

/**
 * Share of prefix tokens that are served from cache. 0.9 assumes steady traffic within the
 * provider's cache TTL (5 min on Anthropic); bursty low-volume traffic will see less.
 */
export const CACHE_HIT_RATE = 0.9;

/** Highest (worst) quality tier acceptable for each requirement. */
export const QUALITY_MAX_TIER: Record<QualityRequirement, 1 | 2 | 3> = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

/**
 * Assumed share of requests that are "easy" enough for a small model, per task.
 * Judgement, not a measurement: classification is mostly easy; agentic and code mostly are not.
 */
export const ROUTING_BASE_SHARE: Record<TaskType, number> = {
  classification: 0.7,
  chat: 0.5,
  summarisation: 0.4,
  rag: 0.3,
  code: 0.15,
  agentic: 0.1,
};

/** "Must stay frontier" means we do not route any traffic away. */
export const ROUTING_QUALITY_FACTOR: Record<QualityRequirement, number> = {
  frontier: 0,
  good_enough: 1,
  cheapest: 1,
};

export const SAVINGS_THRESHOLD_METERLINE_CALL = 1000; // USD / month
export const SAVINGS_THRESHOLD_EFFICIENT = 50; // USD / month
/** If levers other than the committed discount save less than this share, call the setup efficient. */
export const EFFICIENT_RELATIVE_THRESHOLD = 0.05;
