import { describe, expect, it } from "vitest";
import {
  recommendModels,
  calculateRoutingSavings,
  calculateCombinedOptimization,
} from "./optimizer";

const testWorkload = {
  provider: "OpenAI",
  model: "GPT-6.3 Astra",
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "Chat",
  quality: "Good enough is fine",
  repeatedPrefixShare: 0,
  batchEligibleShare: 0,
};

describe("Model optimizer", () => {
  it("returns cheaper model recommendations", () => {
    const results = recommendModels(testWorkload);

    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every((item) => item.monthlySavings > 0)
    ).toBe(true);
  });

  it("returns no more than three recommendations by default", () => {
    const results = recommendModels(testWorkload);

    expect(results.length).toBeLessThanOrEqual(3);
  });

  it("returns recommendations from models meeting the quality tier", () => {
    const results = recommendModels({
      ...testWorkload,
      quality: "Must stay frontier",
    });

    expect(
      results.every((item) => item.tier === "frontier")
    ).toBe(true);
  });

  it("returns an empty list when the current model is unknown", () => {
    const results = recommendModels({
      ...testWorkload,
      model: "Unknown Model",
    });

    expect(results).toEqual([]);
  });

  it("calculates savings when 70% of requests are routed", () => {
    const result = calculateRoutingSavings(testWorkload, 0.7);

    expect(result).not.toBeNull();
    expect(result!.routingSavings).toBeGreaterThan(0);
    expect(result!.routedShare).toBe(0.7);
  });

  it("produces zero savings when no requests are routed", () => {
    const result = calculateRoutingSavings(testWorkload, 0);

    expect(result).not.toBeNull();
    expect(result!.routingSavings).toBeCloseTo(0);
    expect(result!.routedCost).toBeCloseTo(result!.originalCost);
  });

  it("produces full recommendation savings when all requests are routed", () => {
    const result = calculateRoutingSavings(testWorkload, 1);
    const recommendation = recommendModels(testWorkload, 1)[0];

    expect(result).not.toBeNull();
    expect(result!.routingSavings).toBeCloseTo(
      recommendation.monthlySavings
    );
  });

  it("rejects invalid routing shares", () => {
    expect(() =>
      calculateRoutingSavings(testWorkload, 1.5)
    ).toThrow();

    expect(() =>
      calculateRoutingSavings(testWorkload, -0.1)
    ).toThrow();
  });

  it("calculates combined optimization results", () => {
    const result = calculateCombinedOptimization(testWorkload);

    expect(result).not.toBeNull();
    expect(result!.optimizedCost).toBeGreaterThanOrEqual(0);
    expect(result!.totalSavings).toBeCloseTo(
      result!.originalCost - result!.optimizedCost
    );
  });

  it("calculates annual savings as twelve times monthly savings", () => {
    const result = calculateCombinedOptimization(testWorkload);

    expect(result).not.toBeNull();
    expect(result!.annualSavings).toBeCloseTo(
      result!.totalSavings * 12
    );
  });

  it("returns null for an unknown current model", () => {
    const result = calculateCombinedOptimization({
      ...testWorkload,
      model: "Unknown Model",
    });

    expect(result).toBeNull();
  });
});
