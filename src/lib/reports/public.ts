import type { WorkloadReport } from "../engine";

/**
 * The only thing that is ever stored in `reports` and shown on a public URL.
 * Free-text labels are removed because they often contain company or product names.
 * Email, company and role are never part of a report; they live in `leads`.
 */
export function toPublicReport(report: WorkloadReport): WorkloadReport {
  return {
    ...report,
    lines: report.lines.map((l) => ({ ...l, line: { ...l.line, label: "" } })),
  };
}
