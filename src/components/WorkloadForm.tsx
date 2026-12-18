"use client";

import { useState } from "react";

export type Workload = {
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  model: string;
};

const MODELS = ["Model A", "Model B", "Model C"]; // placeholder names, we'll replace these

export default function WorkloadForm() {
  const [requestsPerMonth, setRequestsPerMonth] = useState(10000);
  const [avgInputTokens, setAvgInputTokens] = useState(500);
  const [avgOutputTokens, setAvgOutputTokens] = useState(200);
  const [model, setModel] = useState(MODELS[0]);
  const [submitted, setSubmitted] = useState<Workload | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted({ requestsPerMonth, avgInputTokens, avgOutputTokens, model });
  }

  const inputClass =
    "w-full rounded border border-gray-400 bg-transparent px-3 py-2";

  return (
    <div className="mx-auto max-w-md p-8">
      <h1 className="mb-6 text-2xl font-bold">Describe your workload</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm">Requests per month</span>
          <input
            type="number"
            min={1}
            value={requestsPerMonth}
            onChange={(e) => setRequestsPerMonth(Number(e.target.value))}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Average input tokens per request</span>
          <input
            type="number"
            min={1}
            value={avgInputTokens}
            onChange={(e) => setAvgInputTokens(Number(e.target.value))}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Average output tokens per request</span>
          <input
            type="number"
            min={1}
            value={avgOutputTokens}
            onChange={(e) => setAvgOutputTokens(Number(e.target.value))}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm">Current model</span>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className={inputClass}
          >
            {MODELS.map((m) => (
              <option key={m} value={m} className="text-black">
                {m}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded bg-white px-4 py-2 font-medium text-black"
        >
          Analyze
        </button>
      </form>

      {submitted && (
        <pre className="mt-6 rounded border border-gray-600 p-4 text-sm">
          {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </div>
  );
}