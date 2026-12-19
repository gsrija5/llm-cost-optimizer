import {
  CACHE_HIT_RATE,
  COMMITTED_DISCOUNT,
  EFFICIENT_RELATIVE_THRESHOLD,
  QUALITY_MAX_TIER,
  ROUTING_BASE_SHARE,
  ROUTING_QUALITY_FACTOR,
  SAVINGS_THRESHOLD_EFFICIENT,
  SAVINGS_THRESHOLD_METERLINE_CALL,
} from "./assumptions";
import { listCost, mixCost, type Segment } from "./cost";
import { getModel, MODELS } from "./models";
import type {
  LeverKey,
  LeverStep,
  LineReport,
  ModelSpec,
  OptionRow,
  Verdict,
  WorkloadLine,
  WorkloadReport,
} from "./types";

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export function validateLine(line: WorkloadLine): void {
  getModel(line.modelId); // throws on unknown model
  const nonNeg: [string, number][] = [
    ["requestsPerMonth", line.requestsPerMonth],
    ["inputTokens", line.inputTokens],
    ["outputTokens", line.outputTokens],
  ];
  for (const [name, v] of nonNeg) {
    if (!Number.isFinite(v) || v < 0) throw new Error(`${name} must be a non-negative number`);
  }
  for (const [name, v] of [
    ["cachedPrefixShare", line.cachedPrefixShare],
    ["batchableShare", line.batchableShare],
  ] as const) {
    if (!Number.isFinite(v) || v < 0 || v > 1) throw new Error(`${name} must be between 0 and 1`);
  }
}

/** Cheapest by list price; ties go to the current model, then to the lower id. */
function cheapest(line: WorkloadLine, candidates: ModelSpec[]): ModelSpec {
  return [...candidates].sort((a, b) => {
    const d = listCost(line, a) - listCost(line, b);
    if (Math.abs(d) > 1e-12) return d;
    if (a.id === line.modelId) return -1;
    if (b.id === line.modelId) return 1;
    return a.id.localeCompare(b.id);
  })[0];
}

function meetsBar(line: WorkloadLine, m: ModelSpec): boolean {
  return m.tiers[line.task] <= QUALITY_MAX_TIER[line.quality];
}

/** Lever 1. Cheapest model that meets the quality bar, only if it beats the current model. */
function chooseDowngrade(line: WorkloadLine, current: ModelSpec): ModelSpec {
  const candidates = MODELS.filter((m) => !m.legacy && meetsBar(line, m));
  if (meetsBar(line, current)) candidates.push(current);
  if (candidates.length === 0) return current;
  const best = cheapest(line, candidates);
  return listCost(line, best) < listCost(line, current) ? best : current;
}

/** Lever 2. Send an assumed share of easy requests to the cheapest small model. */
function chooseRouting(line: WorkloadLine, main: ModelSpec) {
  const share = ROUTING_BASE_SHARE[line.task] * ROUTING_QUALITY_FACTOR[line.quality];
  if (share <= 0) return null;
  const pool = MODELS.filter(
    (m) => !m.legacy && m.class === "small" && m.tiers[line.task] <= 3 && m.id !== main.id,
  );
  if (pool.length === 0) return null;
  const target = cheapest(line, pool);
  if (listCost(line, target) >= listCost(line, main)) return null;
  return { share, target };
}

function tradeoff(line: WorkloadLine, m: ModelSpec, current: ModelSpec): string {
  const tier = m.tiers[line.task];
  const tierText = tier === 1 ? "frontier-tier" : tier === 2 ? "strong-tier" : "economy-tier";
  if (m.id === current.id) return `Your current model (${tierText} for this task).`;
  const move =
    m.provider === current.provider
      ? "Same provider, so the migration is a model-name change."
      : `Switching to ${m.provider} means a new SDK and re-testing prompts.`;
  const tok =
    m.tokenizerFactor !== current.tokenizerFactor
      ? " Token counts differ by tokenizer, and the cost includes that."
      : "";
  return `${tierText} for this task. ${move}${tok}`;
}

function rankOptions(line: WorkloadLine, current: ModelSpec): OptionRow[] {
  const pool = MODELS.filter((m) => !m.legacy && meetsBar(line, m));
  if (meetsBar(line, current) && !pool.some((m) => m.id === current.id)) pool.push(current);
  return pool
    .map((m) => ({
      modelId: m.id,
      provider: m.provider,
      name: m.name,
      monthlyCost: mixCost(line, [{ model: m, share: 1 }], { caching: true, batch: true }),
      tier: m.tiers[line.task],
      isCurrent: m.id === current.id,
      tradeoff: tradeoff(line, m, current),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);
}

export function analyzeLine(line: WorkloadLine): LineReport {
  validateLine(line);
  const current = getModel(line.modelId);
  const notes: string[] = [];
  if (!meetsBar(line, current)) {
    notes.push(
      `${current.name} is rated below your stated quality bar for ${line.task}; we do not suggest a costlier swap, but you may want to check output quality.`,
    );
  }
  if (current.legacy) notes.push(`${current.name} is a legacy model; providers may retire it.`);

  const currentCost = listCost(line, current);
  const main = chooseDowngrade(line, current);
  const routing = chooseRouting(line, main);

  const mainOnly: Segment[] = [{ model: main, share: 1 }];
  const mix: Segment[] = routing
    ? [
        { model: routing.target, share: routing.share },
        { model: main, share: 1 - routing.share },
      ]
    : mainOnly;

  // Each lever is measured against the state left by the previous one, so savings cannot overlap.
  const c0 = currentCost;
  const c1 = listCost(line, main);
  const c2 = mixCost(line, mix, { caching: false, batch: false });
  const c3 = mixCost(line, mix, { caching: true, batch: false });
  const c4 = mixCost(line, mix, { caching: true, batch: true });
  const c5 = c4 * (1 - COMMITTED_DISCOUNT);

  const steps: LeverStep[] = [
    {
      lever: "downgrade",
      label: "Model downgrade",
      before: c0,
      after: c1,
      saving: c0 - c1,
      note:
        main.id === current.id
          ? "No cheaper model meets your quality requirement for this task."
          : `${current.name} to ${main.name}, the cheapest model rated ${QUALITY_MAX_TIER[line.quality] === 1 ? "frontier" : QUALITY_MAX_TIER[line.quality] === 2 ? "strong or better" : "adequate"} for ${line.task}.`,
    },
    {
      lever: "routing",
      label: "Routing",
      before: c1,
      after: c2,
      saving: c1 - c2,
      note: routing
        ? `Assumes ${Math.round(routing.share * 100)}% of ${line.task} requests are easy and go to ${routing.target.name}.`
        : line.quality === "frontier"
          ? "Skipped because you need frontier quality on every request."
          : "No cheaper small model qualifies for this task.",
    },
    {
      lever: "caching",
      label: "Prompt caching",
      before: c2,
      after: c3,
      saving: c2 - c3,
      note:
        line.cachedPrefixShare > 0
          ? `Priced on the models you would actually use after steps 1 and 2, at a ${Math.round(CACHE_HIT_RATE * 100)}% hit rate.`
          : "No repeated prefix, so nothing to cache.",
    },
    {
      lever: "batch",
      label: "Batch pricing",
      before: c3,
      after: c4,
      saving: c3 - c4,
      note:
        line.batchableShare > 0
          ? `${Math.round(line.batchableShare * 100)}% of requests move to batch (or off-peak) rates on the final model mix.`
          : "No traffic can wait 24 hours, so batch does not apply.",
    },
    {
      lever: "committed",
      label: "Committed capacity (Meterline)",
      before: c4,
      after: c5,
      saving: c4 - c5,
      note: `Flat ${Math.round(COMMITTED_DISCOUNT * 100)}% off list price, applied last so it never overlaps the other levers.`,
    },
  ];

  const total = c0 - c5;
  const changed = main.id !== current.id;
  const reason = changed
    ? `Move from ${current.name} to ${main.name}${routing ? ` with ${Math.round(routing.share * 100)}% of easy requests on ${routing.target.name}` : ""} to save about ${usd(total)}/month.`
    : total > 0.5
      ? `${current.name} is already the right model; caching, batch and committed capacity save about ${usd(total)}/month.`
      : `This line is already efficient; we found no meaningful savings.`;

  return {
    line,
    currentCost: c0,
    recommendedModelId: main.id,
    routing: routing ? { share: routing.share, targetModelId: routing.target.id } : null,
    steps,
    optimisedBeforeCommit: c4,
    optimisedCost: c5,
    monthlySavings: total,
    reason,
    options: rankOptions(line, current),
    notes,
  };
}

export function verdictFor(
  monthlySavings: number,
  currentMonthly: number,
  savingsBeforeCommit: number,
): Verdict {
  if (monthlySavings >= SAVINGS_THRESHOLD_METERLINE_CALL) return "meterline";
  const relative = currentMonthly > 0 ? savingsBeforeCommit / currentMonthly : 0;
  if (monthlySavings < SAVINGS_THRESHOLD_EFFICIENT || relative < EFFICIENT_RELATIVE_THRESHOLD) {
    return "efficient";
  }
  return "standard";
}

export function analyzeWorkload(lines: WorkloadLine[]): WorkloadReport {
  const reports = lines.map(analyzeLine);
  const sum = (f: (r: LineReport) => number) => reports.reduce((a, r) => a + f(r), 0);
  const byLever = { downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0 } as Record<LeverKey, number>;
  for (const r of reports) for (const s of r.steps) byLever[s.lever] += s.saving;

  const currentMonthly = sum((r) => r.currentCost);
  const optimisedMonthly = sum((r) => r.optimisedCost);
  const optimisedBeforeCommitMonthly = sum((r) => r.optimisedBeforeCommit);
  const monthlySavings = currentMonthly - optimisedMonthly;
  return {
    lines: reports,
    currentMonthly,
    optimisedMonthly,
    optimisedBeforeCommitMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    byLever,
    verdict: verdictFor(monthlySavings, currentMonthly, currentMonthly - optimisedBeforeCommitMonthly),
  };
}
