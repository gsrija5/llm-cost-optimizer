import { CACHE_HIT_RATE } from "./assumptions";
import { getModel } from "./models";
import type { ModelSpec, PriceSet, WorkloadLine } from "./types";

export interface Segment {
  model: ModelSpec;
  /** Share of the line's requests served by this model (segments sum to 1). */
  share: number;
}

export interface CostOptions {
  caching: boolean;
  batch: boolean;
}

const PER_MILLION = 1_000_000;

/** USD for ONE request. Caching is only applied where it is cheaper than not caching. */
export function requestCost(
  p: PriceSet,
  inputTokens: number,
  outputTokens: number,
  prefixShare: number,
  useCache: boolean,
): number {
  const prefix = inputTokens * prefixShare;
  const rest = inputTokens - prefix;
  const uncachedPrefix = prefix * p.input;
  let prefixCost = uncachedPrefix;
  if (useCache && prefix > 0) {
    const missPrice = p.cacheWrite ?? p.input;
    const cached = prefix * (CACHE_HIT_RATE * p.cachedInput + (1 - CACHE_HIT_RATE) * missPrice);
    prefixCost = Math.min(uncachedPrefix, cached);
  }
  return (rest * p.input + prefixCost + outputTokens * p.output) / PER_MILLION;
}

/**
 * Monthly USD for a line served by `segments`. Token counts are entered against the user's
 * CURRENT model, so they are rescaled by the ratio of tokenizer factors for every target.
 */
export function mixCost(line: WorkloadLine, segments: Segment[], opts: CostOptions): number {
  const current = getModel(line.modelId);
  let total = 0;
  for (const seg of segments) {
    const scale = seg.model.tokenizerFactor / current.tokenizerFactor;
    const inTok = line.inputTokens * scale;
    const outTok = line.outputTokens * scale;
    const requests = line.requestsPerMonth * seg.share;
    const prefixShare = opts.caching ? line.cachedPrefixShare : 0;
    const std = requestCost(seg.model.standard, inTok, outTok, prefixShare, opts.caching);
    const bat = requestCost(seg.model.batch, inTok, outTok, prefixShare, opts.caching);
    const batchShare = opts.batch ? line.batchableShare : 0;
    total += requests * ((1 - batchShare) * std + batchShare * bat);
  }
  return total;
}

/** List-price monthly cost of serving the whole line on one model, no levers. */
export function listCost(line: WorkloadLine, model: ModelSpec): number {
  return mixCost(line, [{ model, share: 1 }], { caching: false, batch: false });
}
