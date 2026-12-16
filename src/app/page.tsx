
"use client";

import { useState } from "react";

type Workload = {
  id: number;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
};

export default function Home() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);

  const [form, setForm] = useState({
    provider: "OpenAI",
    model: "GPT-4.1",
    requests: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    task: "Chat",
    quality: "Good enough is fine",
  });

  function addWorkload() {
    const newWorkload: Workload = {
      id: Date.now(),
      ...form,
    };

    setWorkloads([...workloads, newWorkload]);
  }

  function updateForm(field: string, value: string | number) {
    setForm({ ...form, [field]: value });
  }

  return (
    <main className="min-h-screen bg-[#0B1120] px-6 py-12 text-white">
      <div className="mx-auto max-w-4xl">

        <h1 className="text-3xl font-bold text-emerald-400">
          TokenWise
        </h1>

        <h2 className="mt-10 text-3xl font-bold">
          Add your AI workload
        </h2>

        <p className="mt-2 text-gray-400">
          Tell us how you're currently using AI APIs.
        </p>

        <div className="mt-8 grid gap-5 rounded-2xl border border-gray-800 bg-[#131D30] p-7 md:grid-cols-2">

          <div>
            <label>Provider</label>
            <select
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.provider}
              onChange={(e) => updateForm("provider", e.target.value)}
            >
              {["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label>Model</label>
            <input
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.model}
              onChange={(e) => updateForm("model", e.target.value)}
            />
          </div>

          <div>
            <label>Requests per month</label>
            <input
              type="number"
              min="1"
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.requests}
              onChange={(e) => updateForm("requests", Number(e.target.value))}
            />
          </div>

          <div>
            <label>Average input tokens per request</label>
            <input
              type="number"
              min="0"
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.inputTokens}
              onChange={(e) => updateForm("inputTokens", Number(e.target.value))}
            />
          </div>

          <div>
            <label>Average output tokens per request</label>
            <input
              type="number"
              min="0"
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.outputTokens}
              onChange={(e) => updateForm("outputTokens", Number(e.target.value))}
            />
          </div>

          <div>
            <label>Task type</label>
            <select
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.task}
              onChange={(e) => updateForm("task", e.target.value)}
            >
              {["Chat", "Classification/Extraction", "Summarisation", "Code generation", "RAG/Q&A", "Agentic/Multi-step"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label>Quality requirement</label>
            <select
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.quality}
              onChange={(e) => updateForm("quality", e.target.value)}
            >
              {["Must stay frontier", "Good enough is fine", "Cheapest that works"].map((q) => (
                <option key={q}>{q}</option>
              ))}
            </select>
          </div>

          <button
            onClick={addWorkload}
            className="rounded-lg bg-emerald-500 p-3 font-bold hover:bg-emerald-600 md:col-span-2"
          >
            + Add Workload
          </button>
        </div>

        <section className="mt-12">
          <h2 className="text-2xl font-bold">
            Your Workloads ({workloads.length})
          </h2>

          {workloads.length === 0 && (
            <p className="mt-4 text-gray-400">
              No workloads added yet.
            </p>
          )}

          <div className="mt-5 space-y-4">
            {workloads.map((workload) => (
              <div
                key={workload.id}
                className="rounded-xl border border-gray-800 bg-[#131D30] p-5"
              >
                <h3 className="text-lg font-bold text-emerald-400">
                  {workload.provider} — {workload.model}
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  {workload.requests.toLocaleString()} requests/month
                </p>

                <p className="text-sm text-gray-400">
                  Input: {workload.inputTokens} tokens |
                  Output: {workload.outputTokens} tokens
                </p>

                <p className="text-sm text-gray-400">
                  Task: {workload.task}
                </p>

                <p className="text-sm text-gray-400">
                  Quality: {workload.quality}
                </p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </main>
  );
}
