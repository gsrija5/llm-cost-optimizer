import { getModel, type LineReport, type WorkloadReport } from "@/lib/engine";
import { TASK_LABELS } from "@/lib/workload-form";
import LeverChart from "./LeverChart";
import { pct, usd } from "./format";

export default function Results({ report }: { report: WorkloadReport }) {
  return (
    <div className="space-y-10" aria-live="polite">
      <Headline report={report} />
      <VerdictBanner report={report} />
      <LeverChart byLever={report.byLever} />
      <section aria-labelledby="lines-heading" className="space-y-6">
        <h2 id="lines-heading" className="text-lg font-semibold">Line by line</h2>
        {report.lines.map((l) => <LineCard key={l.line.id} r={l} />)}
      </section>
      <p className="text-xs opacity-70">
        Prices are published list prices checked on 2026-12-18. Savings are estimates: they assume a 90% cache hit rate, an
        easy-request share per task type, and a flat 20% committed-capacity discount. Test any model swap on your own data first.
      </p>
    </div>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-gray-500/40 bg-gray-500/5 p-5">
      <p className="text-sm opacity-80">{label}</p>
      <p className={`mt-1 text-3xl font-bold tabular-nums sm:text-4xl ${accent ? "text-emerald-700 dark:text-emerald-400" : ""}`}>{value}</p>
      {sub && <p className="mt-1 text-sm opacity-80">{sub}</p>}
    </div>
  );
}

function Headline({ report }: { report: WorkloadReport }) {
  return (
    <section aria-labelledby="headline-heading">
      <h2 id="headline-heading" className="sr-only">Headline numbers</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Current monthly spend" value={usd(report.currentMonthly)} />
        <Stat label="Optimised monthly spend" value={usd(report.optimisedMonthly)}
          sub={`Saves ${usd(report.monthlySavings)} a month`} />
        <Stat label="Potential annual savings" value={usd(report.annualSavings)} accent />
      </div>
      <p className="mt-2 text-sm opacity-80">
        Without Meterline&apos;s committed discount, optimised spend is {usd(report.optimisedBeforeCommitMonthly)} a month.
      </p>
    </section>
  );
}

function VerdictBanner({ report }: { report: WorkloadReport }) {
  const huge = report.currentMonthly > 0 && report.monthlySavings / report.currentMonthly > 0.9;
  const caution = huge ? (
    <p role="note" className="mt-3 rounded border border-amber-600/60 bg-amber-500/10 p-3 text-sm">
      <strong>Sanity check:</strong> savings above 90% are possible, but they depend on a much cheaper model being good enough
      for your task. Run a sample of real requests through the recommended model before switching.
    </p>
  ) : null;
  if (report.verdict === "meterline") {
    return (
      <section className="rounded-lg border-2 border-emerald-600 bg-emerald-600/10 p-5">
        <h2 className="text-lg font-semibold">There is serious money here: {usd(report.monthlySavings)} a month</h2>
        <p className="mt-1 text-sm">
          Teams at this size usually capture the model and caching savings themselves, then use Meterline&apos;s committed
          capacity and routing gateway to lock in the rest without re-engineering.
        </p>
        {caution}
      </section>
    );
  }
  if (report.verdict === "efficient") {
    return (
      <section className="rounded-lg border border-gray-500/50 bg-gray-500/10 p-5">
        <h2 className="text-lg font-semibold">Your setup is already efficient</h2>
        <p className="mt-1 text-sm">
          We found about {usd(report.monthlySavings)} a month at most, and we would rather say so than invent savings.
          Prices change often, so check back when they move.
        </p>
      </section>
    );
  }
  return caution;
}

function LineCard({ r }: { r: LineReport }) {
  const current = getModel(r.line.modelId);
  const recommended = getModel(r.recommendedModelId);
  const title = r.line.label.trim() || `${TASK_LABELS[r.line.task]} on ${current.name}`;
  return (
    <article className="rounded-lg border border-gray-500/40 p-4 sm:p-5">
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span>{current.name}</span>
        <span className="tabular-nums opacity-80">{usd(r.currentCost)}/mo</span>
        <span aria-hidden="true">→</span>
        <span className="font-medium">{recommended.name}{r.routing ? ` + ${getModel(r.routing.targetModelId).name} for easy requests` : ""}</span>
        <span className="tabular-nums">{usd(r.optimisedCost)}/mo</span>
      </p>
      <p className="mt-1 font-medium text-emerald-700 dark:text-emerald-400">Saves {usd(r.monthlySavings)} a month</p>
      <p className="mt-2 text-sm">{r.reason}</p>
      {r.notes.map((n) => <p key={n} className="mt-2 text-sm text-amber-700 dark:text-amber-400">{n}</p>)}

      <h4 className="mt-5 text-sm font-semibold">Order the levers were applied</h4>
      <ol className="mt-2 space-y-1 text-sm">
        {r.steps.map((s) => (
          <li key={s.lever}>
            <span className="font-medium">{s.label}:</span>{" "}
            <span className="tabular-nums">{s.saving > 0.005 ? `−${usd(s.saving)}` : "$0"}</span>
            <span className="opacity-80"> — {s.note}</span>
          </li>
        ))}
      </ol>

      <h4 className="mt-5 text-sm font-semibold">Top options for this line (caching and batch included)</h4>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <caption className="sr-only">Top three model options for {title}</caption>
          <thead>
            <tr className="border-b border-gray-500/40">
              <th scope="col" className="py-2 pr-3 font-medium">Model</th>
              <th scope="col" className="py-2 pr-3 font-medium">Monthly cost</th>
              <th scope="col" className="py-2 pr-3 font-medium">Quality tier</th>
              <th scope="col" className="py-2 font-medium">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {r.options.map((o) => (
              <tr key={o.modelId} className="border-b border-gray-500/20 align-top">
                <th scope="row" className="py-2 pr-3 font-medium">
                  {o.name}{o.isCurrent ? " (current)" : ""}
                  <span className="block text-xs font-normal opacity-70">{o.provider}</span>
                </th>
                <td className="py-2 pr-3 tabular-nums">{usd(o.monthlyCost)}</td>
                <td className="py-2 pr-3">{o.tier === 1 ? "Frontier" : o.tier === 2 ? "Strong" : "Economy"}</td>
                <td className="py-2">{o.tradeoff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs opacity-70">
        {pct(r.line.cachedPrefixShare)} repeated prefix, {pct(r.line.batchableShare)} deferrable.
      </p>
    </article>
  );
}
