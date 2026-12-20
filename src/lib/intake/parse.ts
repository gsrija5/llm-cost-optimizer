import { DEFAULT_MODEL_ID, newLine } from "../workload-form";
import type { WorkloadLine } from "../engine";
import { FIELD_NAMES, IntakeSchema, type FieldName } from "./schema";

export type IntakeFailure = "empty" | "not_json" | "invalid_output";

export type IntakeParse =
  | { ok: true; lines: WorkloadLine[]; inferred: Record<string, FieldName[]> }
  | { ok: false; reason: IntakeFailure };

/** Models sometimes wrap JSON in fences or add a sentence. Take the outermost {...}. */
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no json object");
  return JSON.parse(text.slice(start, end + 1));
}

/**
 * Validates the LLM's reply against the schema and turns it into form lines. Missing values get
 * safe defaults and are reported as inferred so the UI can mark them for review.
 */
export function parseIntake(rawText: string): IntakeParse {
  let json: unknown;
  try {
    json = extractJson(rawText);
  } catch {
    return { ok: false, reason: "not_json" };
  }
  const parsed = IntakeSchema.safeParse(json);
  if (!parsed.success) {
    // {"lines":[]} is the model's way of saying "no workload found"
    const empty = typeof json === "object" && json !== null && Array.isArray((json as { lines?: unknown }).lines) && (json as { lines: unknown[] }).lines.length === 0;
    return { ok: false, reason: empty ? "empty" : "invalid_output" };
  }

  const inferred: Record<string, FieldName[]> = {};
  const lines = parsed.data.lines.map((l) => {
    const stated = new Set<FieldName>(l.stated);
    const line = newLine({
      label: l.label,
      modelId: l.modelId ?? DEFAULT_MODEL_ID,
      requestsPerMonth: l.requestsPerMonth ?? 10_000,
      inputTokens: l.inputTokens ?? 800,
      outputTokens: l.outputTokens ?? 250,
      task: l.task ?? "chat",
      quality: l.quality ?? "good_enough",
      cachedPrefixShare: l.cachedPrefixShare ?? 0,
      batchableShare: l.batchableShare ?? 0,
    });
    // A value is "inferred" unless the user stated it AND the model gave one (not null).
    inferred[line.id] = FIELD_NAMES.filter((f) => !stated.has(f) || l[f] === null);
    return line;
  });
  return { ok: true, lines, inferred };
}
