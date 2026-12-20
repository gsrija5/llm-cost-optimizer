import { describe, expect, it } from "vitest";
import { analyzeWorkload } from "../src/lib/engine";
import { DEFAULT_MODEL_ID, lineProblems, newLine, sanitizeLines } from "../src/lib/workload-form";

describe("saved form state", () => {
  it("returns null for data that is not a list, so the page falls back to defaults", () => {
    expect(sanitizeLines("garbage")).toBeNull();
    expect(sanitizeLines({ a: 1 })).toBeNull();
    expect(sanitizeLines([])).toBeNull();
    expect(sanitizeLines([null, 5, "x"])).toBeNull();
  });

  it("repairs tampered values: unknown model, out-of-range shares, negative numbers", () => {
    const [line] = sanitizeLines([
      {
        id: "a",
        modelId: "evil/model",
        requestsPerMonth: -50,
        inputTokens: "lots",
        outputTokens: 10,
        task: "nonsense",
        quality: "whatever",
        cachedPrefixShare: 7,
        batchableShare: -1,
      },
    ])!;
    expect(line.modelId).toBe(DEFAULT_MODEL_ID);
    expect(line.requestsPerMonth).toBe(0);
    expect(line.inputTokens).toBe(0);
    expect(line.task).toBe("chat");
    expect(line.quality).toBe("good_enough");
    expect(line.cachedPrefixShare).toBe(1);
    expect(line.batchableShare).toBe(0);
  });

  it("round-trips a valid line so a reload shows what the user typed", () => {
    const original = newLine({ id: "x", label: "Bot", requestsPerMonth: 1234, task: "rag", quality: "cheapest" });
    const restored = sanitizeLines(JSON.parse(JSON.stringify([original])))!;
    expect(restored[0]).toEqual(original);
  });

  it("flags unusable lines before the engine runs, and sanitised lines never crash it", () => {
    expect(lineProblems(newLine({ requestsPerMonth: 0 })).length).toBeGreaterThan(0);
    expect(lineProblems(newLine())).toEqual([]);
    const repaired = sanitizeLines([{ id: "b", requestsPerMonth: 1, inputTokens: 1, outputTokens: 1 }])!;
    expect(() => analyzeWorkload(repaired)).not.toThrow();
  });
});
