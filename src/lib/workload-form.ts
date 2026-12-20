import {
  getModel,
  MODELS,
  TASK_TYPES,
  type QualityRequirement,
  type TaskType,
  type WorkloadLine,
} from "./engine";

export const DEFAULT_MODEL_ID = "openai/gpt-6.3-astra";
export const STORAGE_KEY = "llm-cost-optimizer:v1:lines";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat assistant",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export function newLine(partial: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: partial.id ?? crypto.randomUUID(),
    label: "",
    modelId: DEFAULT_MODEL_ID,
    requestsPerMonth: 10_000,
    inputTokens: 800,
    outputTokens: 250,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0.5,
    batchableShare: 0,
    ...partial,
  };
}

/** Stable value used before the browser's saved form has been read. */
export const DEFAULT_LINES: WorkloadLine[] = [
  newLine({ id: "default-line-1", label: "Chat assistant" }),
];

const QUALITIES: QualityRequirement[] = ["frontier", "good_enough", "cheapest"];
const knownModel = (id: unknown): id is string =>
  typeof id === "string" && MODELS.some((m) => m.id === id);

const num = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

/**
 * Turns whatever was in localStorage into safe lines. Anything corrupted, tampered with or
 * saved by an older version is repaired or dropped, so a bad save can never crash the page.
 * Returns null when nothing usable is found.
 */
export function sanitizeLines(raw: unknown): WorkloadLine[] | null {
  if (!Array.isArray(raw)) return null;
  const out: WorkloadLine[] = [];
  for (const item of raw.slice(0, 10)) {
    if (typeof item !== "object" || item === null) continue;
    const r = item as Record<string, unknown>;
    out.push(
      newLine({
        id: typeof r.id === "string" && r.id ? r.id : crypto.randomUUID(),
        label: typeof r.label === "string" ? r.label.slice(0, 80) : "",
        modelId: knownModel(r.modelId) ? r.modelId : DEFAULT_MODEL_ID,
        requestsPerMonth: num(r.requestsPerMonth, 0, 1e10, 0),
        inputTokens: num(r.inputTokens, 0, 2_000_000, 0),
        outputTokens: num(r.outputTokens, 0, 2_000_000, 0),
        task: TASK_TYPES.includes(r.task as TaskType) ? (r.task as TaskType) : "chat",
        quality: QUALITIES.includes(r.quality as QualityRequirement)
          ? (r.quality as QualityRequirement)
          : "good_enough",
        cachedPrefixShare: num(r.cachedPrefixShare, 0, 1, 0),
        batchableShare: num(r.batchableShare, 0, 1, 0),
      }),
    );
  }
  return out.length > 0 ? out : null;
}

/** Human-readable problems with a line, shown before the engine runs. */
export function lineProblems(line: WorkloadLine): string[] {
  const problems: string[] = [];
  if (!(line.requestsPerMonth > 0)) problems.push("Requests per month must be above 0.");
  if (!(line.inputTokens > 0)) problems.push("Average input tokens must be above 0.");
  if (!(line.outputTokens >= 0)) problems.push("Average output tokens cannot be negative.");
  try {
    getModel(line.modelId);
  } catch {
    problems.push("Choose a model from the list.");
  }
  return problems;
}
