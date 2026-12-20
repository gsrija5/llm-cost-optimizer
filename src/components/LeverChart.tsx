import type { LeverKey } from "@/lib/engine";
import { usd } from "./format";

const ORDER: { key: LeverKey; label: string; color: string }[] = [
  { key: "downgrade", label: "Model downgrade", color: "bg-emerald-600" },
  { key: "routing", label: "Routing", color: "bg-sky-600" },
  { key: "caching", label: "Prompt caching", color: "bg-violet-600" },
  { key: "batch", label: "Batch pricing", color: "bg-amber-600" },
  { key: "committed", label: "Committed capacity (Meterline)", color: "bg-rose-600" },
];

export default function LeverChart({ byLever }: { byLever: Record<LeverKey, number> }) {
  const max = Math.max(...ORDER.map((o) => byLever[o.key]), 1);
  const summary = ORDER.map((o) => `${o.label} ${usd(byLever[o.key])}`).join(", ");
  return (
    <section aria-labelledby="levers-heading">
      <h2 id="levers-heading" className="text-lg font-semibold">Where the savings come from</h2>
      <p className="mb-3 text-sm opacity-80">Monthly savings per lever, applied in this order so nothing is counted twice.</p>
      <ul className="space-y-3" aria-label={`Savings by lever per month: ${summary}`}>
        {ORDER.map((o) => {
          const v = Math.max(0, byLever[o.key]);
          return (
            <li key={o.key}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{o.label}</span>
                <span className="font-medium tabular-nums">{usd(v)}/mo</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded bg-gray-500/20" aria-hidden="true">
                <div className={`h-full rounded ${o.color}`} style={{ width: `${(v / max) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
