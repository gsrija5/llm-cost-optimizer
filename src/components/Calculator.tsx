"use client";

import { useState } from "react";
import { analyzeWorkload, type WorkloadReport } from "@/lib/engine";
import { usePersistentState } from "@/hooks/usePersistentState";
import { DEFAULT_LINES, lineProblems, sanitizeLines, STORAGE_KEY } from "@/lib/workload-form";
import Results from "./Results";
import WorkloadForm from "./WorkloadForm";

export default function Calculator() {
  const [lines, setLines] = usePersistentState(STORAGE_KEY, DEFAULT_LINES, sanitizeLines);
  const [report, setReport] = useState<WorkloadReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  function calculate() {
    const problem = lines.flatMap(lineProblems)[0];
    if (problem) {
      setReport(null);
      setError(`Please fix the highlighted fields first. ${problem}`);
      return;
    }
    try {
      setReport(analyzeWorkload(lines));
      setError(null);
    } catch (e) {
      setReport(null);
      setError(e instanceof Error ? e.message : "Something went wrong while calculating.");
    }
  }

  return (
    <div className="space-y-12">
      <WorkloadForm lines={lines} onChange={setLines} onSubmit={calculate} error={error} />
      {report && <Results report={report} />}
    </div>
  );
}
