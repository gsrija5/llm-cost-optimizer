import { z } from "zod";
import { MODELS, TASK_TYPES } from "../engine";

export const MAX_INPUT_CHARS = 1500;
export const MAX_LINES = 10;

export const FIELD_NAMES = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "cachedPrefixShare",
  "batchableShare",
] as const;
export type FieldName = (typeof FIELD_NAMES)[number];

const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

const share = z.number().min(0).max(1).nullable();
const count = (max: number) => z.number().min(0).max(max).nullable();

/** What the LLM must return. Anything else is rejected, never repaired silently. */
export const IntakeSchema = z.object({
  lines: z
    .array(
      z.object({
        label: z.string().max(80),
        modelId: z.enum(MODEL_IDS).nullable(),
        requestsPerMonth: count(1e10),
        inputTokens: count(2_000_000),
        outputTokens: count(2_000_000),
        task: z.enum(TASK_TYPES).nullable(),
        quality: z.enum(["frontier", "good_enough", "cheapest"]).nullable(),
        cachedPrefixShare: share,
        batchableShare: share,
        /** Fields the user actually stated. Everything else is treated as inferred. */
        stated: z.array(z.enum(FIELD_NAMES)).max(FIELD_NAMES.length),
      }),
    )
    .min(1)
    .max(MAX_LINES),
});
export type IntakeOutput = z.infer<typeof IntakeSchema>;
