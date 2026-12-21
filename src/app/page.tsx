
"use client";

import { useEffect, useState } from "react";
import { modelPricing } from "./lib/models";
import {
  calculateCost,
  calculateOptimizationBreakdown,
} from "./lib/cost";

import {
  recommendModels,
  calculateRoutingSavings,
  calculateCombinedOptimization,
} from "./lib/optimizer";

type Workload = {
  id: number;
  provider: string;
  model: string;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  task: string;
  quality: string;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
};

export default function Home() {
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [capacityDiscountEnabled, setCapacityDiscountEnabled] = useState(false);
  const [routingShare, setRoutingShare] = useState(70);

  useEffect(() => {
    const savedWorkloads = localStorage.getItem("tokenwise-workloads");

    if (savedWorkloads) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWorkloads(JSON.parse(savedWorkloads));
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem(
      "tokenwise-workloads",
      JSON.stringify(workloads)
    );
  }, [workloads, isLoaded]);

  const [form, setForm] = useState({
    provider: "OpenAI",
    model: "GPT-4.1",
    requests: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    task: "Chat",
    quality: "Good enough is fine",
    repeatedPrefixShare: 0,
    batchEligibleShare: 0,
  });

  const totalWorkloadCost = workloads.reduce(
    (total, workload) => {
      const model = modelPricing.find(
        (m) =>
          m.provider === workload.provider &&
          m.model === workload.model
      );

      if (!model) return total;

      const cost = calculateCost(
        workload.requests,
        workload.inputTokens,
        workload.outputTokens,
        {
          inputPerMillion: model.inputPerMillion,
          outputPerMillion: model.outputPerMillion,
          cachedInputPerMillion: model.cachedInputPerMillion,
        },
        0,
        0
      );

      return {
        inputCost: total.inputCost + cost.inputCost,
        outputCost: total.outputCost + cost.outputCost,
        totalCost: total.totalCost + cost.totalCost,
      };
    },
    { inputCost: 0, outputCost: 0, totalCost: 0 }
  );

  const discountedMonthlyCost = totalWorkloadCost.totalCost * (capacityDiscountEnabled ? 0.8 : 1);

  function exportWorkloadsCsv() {
    const headers = ["Provider", "Model", "Requests/month", "Input tokens/request", "Output tokens/request", "Task", "Quality", "Repeated prefix share", "Batch eligible share"];
    const rows = workloads.map((w) => [w.provider, w.model, w.requests, w.inputTokens, w.outputTokens, w.task, w.quality, w.repeatedPrefixShare, w.batchEligibleShare]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "tokenwise-workloads.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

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
          Tell us how you are currently using AI APIs.
        </p>

        <div className="mt-8 grid gap-5 rounded-2xl border border-gray-800 bg-[#131D30] p-7 md:grid-cols-2">

          <div>
            <label>Provider</label>
            <select
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.provider}
              onChange={(e) => {
                const provider = e.target.value;
                const firstModel = modelPricing.find(
                  (m) => m.provider === provider
                );

                setForm({
                  ...form,
                  provider,
                  model: firstModel?.model ?? "",
                });
              }}
            >
              {["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label>Model</label>
            <select
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.model}
              onChange={(e) => updateForm("model", e.target.value)}
            >
              {modelPricing
                .filter((m) => m.provider === form.provider)
                .map((m) => (
                  <option key={m.id} value={m.model}>
                    {m.model}
                  </option>
                ))}
            </select>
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

          <div>
            <label>Repeated prefix share (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.repeatedPrefixShare * 100}
              onChange={(e) =>
                updateForm("repeatedPrefixShare", Number(e.target.value) / 100)
              }
            />
          </div>

          <div>
            <label>Batch-eligible share (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              className="mt-2 w-full rounded-lg bg-gray-800 p-3"
              value={form.batchEligibleShare * 100}
              onChange={(e) =>
                updateForm("batchEligibleShare", Number(e.target.value) / 100)
              }
            />
          </div>

          <button
            onClick={addWorkload}
            className="rounded-lg bg-emerald-500 p-3 font-bold hover:bg-emerald-600 md:col-span-2"
          >
            + Add Workload
          </button>
        </div>

        {workloads.length > 0 && (
          <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-[#131D30] p-6">
            <h2 className="text-xl font-bold text-emerald-400">
              Current Monthly Spend (Before Optimization)
            </h2>

            <p className="mt-3 text-3xl font-bold">
              ${totalWorkloadCost.totalCost.toFixed(2)}
            </p>

            <label className="mt-4 flex items-center gap-2 text-sm text-gray-300">\n              <input type="checkbox" checked={capacityDiscountEnabled} onChange={(e) => setCapacityDiscountEnabled(e.target.checked)} />\n              Apply Meterline committed-capacity scenario (20% discount)\n            </label>\n            <p className="mt-2 text-sm text-emerald-300">Estimated cost with capacity scenario: ${discountedMonthlyCost.toFixed(2)}</p>\n            <p className="mt-1 text-xs text-gray-500">Illustrative scenario only; assumes the full workload qualifies for the committed-capacity discount.</p>\n            <div className="mt-4 space-y-2 text-sm text-gray-400">
              <p>
                Total input cost: ${totalWorkloadCost.inputCost.toFixed(2)}
              </p>
              <p>
                Total output cost: ${totalWorkloadCost.outputCost.toFixed(2)}
              </p>
              <p>
                Workloads included: {workloads.length}
              </p>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">\n          <button onClick={exportWorkloadsCsv} disabled={workloads.length === 0} className="rounded-lg border border-emerald-500/50 px-4 py-2 text-sm text-emerald-300 disabled:opacity-40">Export workloads CSV</button>\n          <label className="flex items-center gap-3 text-sm text-gray-300">\n            Routing share: {routingShare}%\n            <input type="range" min="0" max="100" step="5" value={routingShare} onChange={(e) => setRoutingShare(Number(e.target.value))} />\n          </label>\n        </div>\n\n        <section className="mt-12">
          <h2 className="text-2xl font-bold">
            Your Workloads ({workloads.length})
          </h2>

          {workloads.length === 0 && (
            <p className="mt-4 text-gray-400">
              No workloads added yet.
            </p>
          )}

          <div className="mt-5 space-y-4">
            {workloads.map((workload) => {
              const recommendations = recommendModels(workload);
              const currentModel = modelPricing.find(
                (m) =>
                  m.provider === workload.provider &&
                  m.model === workload.model
              );

              const batchRate = currentModel?.batchRates?.[0];

              const optimization = currentModel
                ? calculateOptimizationBreakdown(
                    workload.requests,
                    workload.inputTokens,
                    workload.outputTokens,
                    {
                      inputPerMillion: currentModel.inputPerMillion,
                      outputPerMillion: currentModel.outputPerMillion,
                      cachedInputPerMillion: currentModel.cachedInputPerMillion,
                      batchInputPerMillion: batchRate?.inputPerMillion,
                      batchOutputPerMillion: batchRate?.outputPerMillion,
                    },
                    workload.repeatedPrefixShare,
                    workload.batchEligibleShare
                  )
                : null;

              const routing = calculateRoutingSavings(workload, routingShare / 100);
              const combined = calculateCombinedOptimization(workload);

              return (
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
                    Input: {workload.inputTokens} tokens | Output: {workload.outputTokens} tokens
                  </p>

                  <p className="text-sm text-gray-400">
                    Task: {workload.task}
                  </p>

                  <p className="text-sm text-gray-400">
                    Quality: {workload.quality}
                  </p>

                  <div className="mt-5 border-t border-gray-700 pt-4">
                    <h4 className="font-bold text-white">
                      Recommended cheaper models
                    </h4>

                    {recommendations.length === 0 ? (
                      <p className="mt-2 text-sm text-gray-400">
                        No cheaper eligible alternatives found for this workload.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-3">
                        {recommendations.map((recommendation) => (
                          <div
                            key={`${recommendation.provider}-${recommendation.model}`}
                            className="rounded-lg bg-gray-800/70 p-4"
                          >
                            <p className="font-semibold text-emerald-300">
                              {recommendation.provider} — {recommendation.model}
                            </p>

                            <p className="mt-1 text-sm text-gray-300">
                              Quality tier: {recommendation.tier}
                            </p>

                            <p className="mt-1 text-sm text-gray-300">
                              Estimated monthly cost: $
                              {recommendation.recommendedCost.toFixed(2)}
                            </p>

                            <p className="mt-1 text-sm font-semibold text-emerald-400">
                              Monthly savings: $
                              {recommendation.monthlySavings.toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {optimization && (
                    <div className="mt-5 rounded-xl border border-blue-500/30 bg-blue-500/5 p-5">
                      <h4 className="text-lg font-bold text-blue-300">
                        Optimization Breakdown
                      </h4>

                      <div className="mt-4 space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-300">
                            Original monthly cost
                          </span>
                          <span>${optimization.originalCost.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-gray-300">
                            Prompt caching savings
                          </span>
                          <span className="text-emerald-400">
                            ${optimization.cachingSavings.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex justify-between">
                          <span className="text-gray-300">
                            Batch processing savings
                          </span>
                          <span className="text-emerald-400">
                            ${optimization.batchSavings.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex justify-between border-t border-gray-700 pt-3 font-semibold">
                          <span>Cost after caching and batch</span>
                          <span>${optimization.optimizedCost.toFixed(2)}</span>
                        </div>
                      </div>

                      {routing && (
                        <div className="mt-5 border-t border-gray-700 pt-4">
                          <h5 className="font-semibold text-blue-300">
                            Smart Routing Scenario
                          </h5>

                          <p className="mt-2 text-sm text-gray-300">
                            {Math.round(routing.routedShare * 100)}% of requests
                            routed to {routing.routedProvider} — {routing.routedModel}.
                            Remaining requests stay on {workload.model}.
                          </p>

                          <div className="mt-3 flex justify-between text-sm">
                            <span>Estimated routing savings</span>
                            <span className="font-semibold text-emerald-400">
                              ${routing.routingSavings.toFixed(2)}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-gray-500">
                            Routing is a separate scenario. Its savings are not
                            added to caching and batch savings.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {combined && (
                    <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
                      <h3 className="text-lg font-semibold text-blue-900">
                        Combined Optimization Results
                      </h3>

                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-sm text-gray-600">Original monthly cost</p>
                          <p className="text-xl font-bold">
                            ${combined.originalCost.toFixed(2)}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600">Optimized monthly cost</p>
                          <p className="text-xl font-bold text-green-700">
                            ${combined.optimizedCost.toFixed(2)}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600">Total monthly savings</p>
                          <p className="text-xl font-bold text-green-700">
                            ${combined.totalSavings.toFixed(2)}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600">Annual savings</p>
                          <p className="text-xl font-bold text-green-700">
                            ${combined.annualSavings.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-blue-200 pt-3 text-sm text-gray-700">
                        <p>Model downgrade savings: ${combined.modelDowngradeSavings.toFixed(2)}</p>
                        <p>Caching savings: ${combined.cachingSavings.toFixed(2)}</p>
                        <p>Batch savings: ${combined.batchSavings.toFixed(2)}</p>
                      </div>

                      <p className="mt-3 text-sm text-gray-600">
                        Selected model: {combined.selectedProvider} — {combined.selectedModel}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={() =>
                      setWorkloads(workloads.filter((w) => w.id !== workload.id))
                    }
                    className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm text-red-400 hover:bg-red-500/30"
                  >
                    Remove workload
                  </button>
                </div>
              );
            })}
          </div>
        </section>

      </div>
    </main>
  );
}
