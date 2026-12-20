"use client";

import { MODELS, TASK_TYPES, type Provider, type QualityRequirement, type TaskType, type WorkloadLine } from "@/lib/engine";
import { lineProblems, newLine, QUALITY_LABELS, TASK_LABELS } from "@/lib/workload-form";

const MAX_LINES = 10;
const PROVIDERS: Provider[] = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Open-weight (Together AI)"];

const field =
  "w-full rounded border border-gray-500/60 bg-transparent px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500";

interface Props {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
  onSubmit: () => void;
  error: string | null;
  /** Fields per line id that the AI guessed; cleared once the user edits them. */
  inferred?: Record<string, string[]>;
  onEdited?: (lineId: string, fields: string[]) => void;
}

export default function WorkloadForm({ lines, onChange, onSubmit, error, inferred = {}, onEdited }: Props) {
  const update = (id: string, patch: Partial<WorkloadLine>) => {
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    onEdited?.(id, Object.keys(patch));
  };
  const guess = (id: string, f: string) => (inferred[id] ?? []).includes(f);
  const remove = (id: string) => onChange(lines.filter((l) => l.id !== id));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-6"
      noValidate
    >
      {lines.map((line, index) => {
        const problems = lineProblems(line);
        const p = (suffix: string) => `${line.id}-${suffix}`;
        return (
          <fieldset key={line.id} className="rounded-lg border border-gray-500/40 bg-gray-500/5 p-4 sm:p-5">
            <legend className="px-2 text-sm font-semibold">Workload line {index + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={p("label")} className="mb-1 block text-sm">What is this workload? (optional)</label>
                <input id={p("label")} className={field} value={line.label} maxLength={80}
                  placeholder="e.g. Support chatbot"
                  onChange={(e) => update(line.id, { label: e.target.value })} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={p("model")} className="mb-1 block text-sm">Current provider and model{guess(line.id, "modelId") && <Badge />}</label>
                <select id={p("model")} className={field} value={line.modelId}
                  onChange={(e) => update(line.id, { modelId: e.target.value })}>
                  {PROVIDERS.map((prov) => (
                    <optgroup key={prov} label={prov}>
                      {MODELS.filter((m) => m.provider === prov).map((m) => (
                        <option key={m.id} value={m.id} className="text-black">{m.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <NumberField id={p("req")} guess={guess(line.id, "requestsPerMonth")} label="Requests per month" value={line.requestsPerMonth}
                onChange={(v) => update(line.id, { requestsPerMonth: v })} min={0} />
              <div className="hidden sm:block" />
              <NumberField id={p("in")} guess={guess(line.id, "inputTokens")} label="Average input tokens per request" value={line.inputTokens}
                onChange={(v) => update(line.id, { inputTokens: v })} min={0}
                hint="Prompt + context you send. About 4 characters per token." />
              <NumberField id={p("out")} guess={guess(line.id, "outputTokens")} label="Average output tokens per request" value={line.outputTokens}
                onChange={(v) => update(line.id, { outputTokens: v })} min={0} />

              <div>
                <label htmlFor={p("task")} className="mb-1 block text-sm">Task type{guess(line.id, "task") && <Badge />}</label>
                <select id={p("task")} className={field} value={line.task}
                  onChange={(e) => update(line.id, { task: e.target.value as TaskType })}>
                  {TASK_TYPES.map((t) => (
                    <option key={t} value={t} className="text-black">{TASK_LABELS[t]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={p("quality")} className="mb-1 block text-sm">Quality requirement{guess(line.id, "quality") && <Badge />}</label>
                <select id={p("quality")} className={field} value={line.quality}
                  onChange={(e) => update(line.id, { quality: e.target.value as QualityRequirement })}>
                  {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((q) => (
                    <option key={q} value={q} className="text-black">{QUALITY_LABELS[q]}</option>
                  ))}
                </select>
              </div>

              <PercentField id={p("prefix")} guess={guess(line.id, "cachedPrefixShare")} label="Input that is a repeated prefix (%)" value={line.cachedPrefixShare}
                onChange={(v) => update(line.id, { cachedPrefixShare: v })}
                hint="System prompt or shared context sent every time. Needed for caching savings." />
              <PercentField id={p("batch")} guess={guess(line.id, "batchableShare")} label="Requests that can wait up to 24 hours (%)" value={line.batchableShare}
                onChange={(v) => update(line.id, { batchableShare: v })}
                hint="Nightly jobs, backfills. Needed for batch savings." />
            </div>

            {problems.length > 0 && (
              <ul className="mt-3 list-disc pl-5 text-sm text-red-600 dark:text-red-400" role="alert">
                {problems.map((m) => <li key={m}>{m}</li>)}
              </ul>
            )}
            {lines.length > 1 && (
              <button type="button" onClick={() => remove(line.id)}
                className="mt-4 text-sm underline underline-offset-2 hover:no-underline">
                Remove this line
              </button>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={lines.length >= MAX_LINES}
          onClick={() => onChange([...lines, newLine()])}
          className="rounded border border-gray-500/60 px-4 py-2 text-sm hover:bg-gray-500/10 disabled:opacity-50">
          + Add another workload line
        </button>
        <button type="submit"
          className="rounded bg-emerald-700 px-5 py-2 font-medium text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
          Calculate my savings
        </button>
      </div>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </form>
  );
}

function Badge() {
  return (
    <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
      AI estimate: please check
    </span>
  );
}

function NumberField(props: {
  id: string; guess?: boolean; label: string; value: number; min: number; hint?: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="mb-1 block text-sm">{props.label}{props.guess && <Badge />}</label>
      <input id={props.id} type="number" inputMode="numeric" min={props.min} className={field}
        value={Number.isFinite(props.value) ? props.value : ""}
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
        onChange={(e) => props.onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
      {props.hint && <p id={`${props.id}-hint`} className="mt-1 text-xs opacity-70">{props.hint}</p>}
    </div>
  );
}

function PercentField(props: {
  id: string; guess?: boolean; label: string; value: number; hint?: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="mb-1 block text-sm">{props.label}{props.guess && <Badge />}</label>
      <input id={props.id} type="number" inputMode="numeric" min={0} max={100} className={field}
        value={Math.round(props.value * 100)}
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
        onChange={(e) => {
          const n = e.target.value === "" ? 0 : Number(e.target.value);
          props.onChange(Math.min(100, Math.max(0, n)) / 100);
        }} />
      {props.hint && <p id={`${props.id}-hint`} className="mt-1 text-xs opacity-70">{props.hint}</p>}
    </div>
  );
}
