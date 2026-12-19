import { describe, expect, it } from "vitest";
import {
  analyzeLine,
  analyzeWorkload,
  getModel,
  listCost,
  mixCost,
  MODELS,
  verdictFor,
  type WorkloadLine,
} from "../src/lib/engine";

const base: WorkloadLine = {
  id: "l1",
  label: "Support bot",
  modelId: "openai/gpt-6.3-astra",
  requestsPerMonth: 10_000,
  inputTokens: 500,
  outputTokens: 200,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
};

describe("cost engine", () => {
  it("computes current monthly cost from published per-token prices", () => {
    // 10k requests x (500 x $8 + 200 x $40) / 1M = $120
    expect(listCost(base, getModel(base.modelId))).toBeCloseTo(120, 6);
  });

  it("never recommends a model below the user's quality requirement", () => {
    const line = { ...base, quality: "frontier" as const };
    const r = analyzeLine(line);
    expect(getModel(r.recommendedModelId).tiers[line.task]).toBe(1);
    for (const o of r.options) expect(o.tier).toBe(1);
  });

  it("downgrades a frontier model to a cheaper eligible one for 'good enough' work", () => {
    const r = analyzeLine(base);
    expect(r.recommendedModelId).not.toBe(base.modelId);
    expect(r.steps[0].saving).toBeGreaterThan(0);
  });

  it("does not double count: lever savings sum exactly to total savings", () => {
    const line = { ...base, cachedPrefixShare: 0.6, batchableShare: 0.5 };
    const r = analyzeLine(line);
    const sum = r.steps.reduce((a, s) => a + s.saving, 0);
    expect(sum).toBeCloseTo(r.currentCost - r.optimisedCost, 9);
    // each step starts where the previous one ended
    for (let i = 1; i < r.steps.length; i++) {
      expect(r.steps[i].before).toBeCloseTo(r.steps[i - 1].after, 9);
    }
  });

  it("does not count caching savings on a model the engine just replaced", () => {
    const line = { ...base, cachedPrefixShare: 0.8 };
    const r = analyzeLine(line);
    const current = getModel(line.modelId);
    // naive: caching priced on the ORIGINAL expensive model
    const naive =
      mixCost(line, [{ model: current, share: 1 }], { caching: false, batch: false }) -
      mixCost(line, [{ model: current, share: 1 }], { caching: true, batch: false });
    const caching = r.steps.find((s) => s.lever === "caching")!;
    expect(r.recommendedModelId).not.toBe(current.id);
    expect(caching.saving).toBeLessThan(naive);
  });

  it("skips caching and batch when there is no prefix or deferrable traffic", () => {
    const r = analyzeLine(base);
    expect(r.steps.find((s) => s.lever === "caching")!.saving).toBe(0);
    expect(r.steps.find((s) => s.lever === "batch")!.saving).toBe(0);
  });

  it("applies the 20% committed discount last, on the post-lever spend", () => {
    const r = analyzeLine({ ...base, cachedPrefixShare: 0.5, batchableShare: 0.3 });
    expect(r.optimisedCost).toBeCloseTo(r.optimisedBeforeCommit * 0.8, 9);
  });

  it("never lets caching increase cost", () => {
    for (const m of MODELS) {
      const line = { ...base, modelId: m.id, cachedPrefixShare: 0.9 };
      const without = mixCost(line, [{ model: m, share: 1 }], { caching: false, batch: false });
      const withCache = mixCost(line, [{ model: m, share: 1 }], { caching: true, batch: false });
      expect(withCache).toBeLessThanOrEqual(without + 1e-9);
    }
  });

  it("does not route any traffic when the user must stay frontier", () => {
    const r = analyzeLine({ ...base, quality: "frontier", task: "classification" });
    expect(r.routing).toBeNull();
  });

  it("rescales tokens by tokenizer when comparing across providers", () => {
    // Same list prices would make these equal; the 1.3x Claude tokenizer must raise the cost.
    const claude = getModel("anthropic/claude-opus-5-5");
    const line = { ...base, modelId: "openai/gpt-6.3-astra" };
    const onClaude = listCost(line, claude);
    const unscaled = (10_000 * (500 * 4 + 200 * 20)) / 1e6;
    expect(onClaude).toBeCloseTo(unscaled * 1.3, 6);
  });

  it("calls an already-cheapest setup efficient and invents no model-swap savings", () => {
    const line: WorkloadLine = {
      ...base,
      modelId: "mistral/mistral-5-nano",
      task: "classification",
      quality: "cheapest",
      requestsPerMonth: 100_000,
      inputTokens: 300,
      outputTokens: 20,
    };
    const report = analyzeWorkload([line]);
    expect(report.lines[0].steps[0].saving).toBe(0);
    expect(report.verdict).toBe("efficient");
  });

  it("flags big savers for Meterline and uses honest thresholds", () => {
    expect(verdictFor(1500, 5000, 1000)).toBe("meterline");
    expect(verdictFor(30, 100, 10)).toBe("efficient");
    expect(verdictFor(300, 1000, 200)).toBe("standard");
  });

  it("returns at most three comparison options, cheapest first", () => {
    const r = analyzeLine(base);
    expect(r.options.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < r.options.length; i++) {
      expect(r.options[i].monthlyCost).toBeGreaterThanOrEqual(r.options[i - 1].monthlyCost);
    }
  });

  it("rejects invalid input instead of producing a number", () => {
    expect(() => analyzeLine({ ...base, requestsPerMonth: -1 })).toThrow();
    expect(() => analyzeLine({ ...base, batchableShare: 1.5 })).toThrow();
    expect(() => analyzeLine({ ...base, modelId: "nope/none" })).toThrow();
  });

  it("aggregates lines and per-lever totals into the headline numbers", () => {
    const second: WorkloadLine = {
      ...base,
      id: "l2",
      label: "Nightly tagging",
      modelId: "openai/gpt-6.2-sol",
      task: "classification",
      requestsPerMonth: 200_000 * 30,
      inputTokens: 400,
      outputTokens: 30,
      batchableShare: 1,
    };
    const rep = analyzeWorkload([base, second]);
    const leverSum = Object.values(rep.byLever).reduce((a, b) => a + b, 0);
    expect(leverSum).toBeCloseTo(rep.monthlySavings, 6);
    expect(rep.annualSavings).toBeCloseTo(rep.monthlySavings * 12, 6);
    expect(rep.currentMonthly).toBeCloseTo(rep.lines[0].currentCost + rep.lines[1].currentCost, 6);
  });
});
