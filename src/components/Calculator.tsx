"use client";

import { useState } from "react";
import { analyzeWorkload, type WorkloadLine, type WorkloadReport } from "@/lib/engine";
import { usePersistentState } from "@/hooks/usePersistentState";
import { DEFAULT_LINES, lineProblems, sanitizeLines, STORAGE_KEY } from "@/lib/workload-form";
import IntakeBox, { type IntakeSuccess } from "./IntakeBox";
import Results from "./Results";
import SavePanel from "./SavePanel";
import WorkloadForm from "./WorkloadForm";

export default function Calculator() {
  const [lines, setLines] = usePersistentState(STORAGE_KEY, DEFAULT_LINES, sanitizeLines);
  const [report, setReport] = useState<WorkloadReport | null>(null);
  const [reportLines, setReportLines] = useState<WorkloadLine[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [inferred, setInferred] = useState<Record<string, string[]>>({});

  function applyIntake(r: IntakeSuccess) {
    setLines(r.lines);
    setInferred(r.inferred);
    setReport(null); // nothing is calculated until the user has reviewed the extracted values
    setError(null);
  }
  function clearInferred(lineId: string, fields: string[]) {
    setInferred((prev) => (prev[lineId] ? { ...prev, [lineId]: prev[lineId].filter((f) => !fields.includes(f)) } : prev));
  }

  function calculate() {
    const problem = lines.flatMap(lineProblems)[0];
    if (problem) {
      setReport(null);
      setError(`Please fix the highlighted fields first. ${problem}`);
      return;
    }
    try {
      setReport(analyzeWorkload(lines));
      setReportLines(lines); // what was calculated is what gets saved, even if the form is edited afterwards
      setError(null);
    } catch (e) {
      setReport(null);
      setError(e instanceof Error ? e.message : "Something went wrong while calculating.");
    }
  }

  return (
    <div className="space-y-12">
      <div>
        <IntakeBox onResult={applyIntake} />
        <WorkloadForm lines={lines} onChange={setLines} onSubmit={calculate} error={error}
          inferred={inferred} onEdited={clearInferred} />
      </div>
      {report && (
        <>
          <Results report={report} />
          <SavePanel lines={reportLines} verdict={report.verdict} />
        </>
      )}
    </div>
  );
}
