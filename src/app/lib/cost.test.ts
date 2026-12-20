import { describe, expect, it } from "vitest";
import {
  calculateCost,
  calculateOptimizationBreakdown,
} from "./cost";

describe("Cost engine", () => {
  const pricing = {
    inputPerMillion: 1,
    outputPerMillion: 2,
    cachedInputPerMillion: 0.5,
  };

  it("calculates normal input and output costs", () => {
    const result = calculateCost(1000, 1000, 500, pricing);

    expect(result.inputCost).toBe(1);
    expect(result.outputCost).toBe(1);
    expect(result.totalCost).toBe(2);
  });

  it("reduces input cost when repeated prefixes are cached", () => {
    const result = calculateCost(
      1000, 1000, 500, pricing, 0.5
    );

    expect(result.inputCost).toBe(0.75);
    expect(result.totalCost).toBe(1.75);
  });

  it("uses normal input pricing when no cache price exists", () => {
    const result = calculateCost(
      1000,
      1000,
      500,
      {
        inputPerMillion: 1,
        outputPerMillion: 2,
      },
      0.5
    );

    expect(result.inputCost).toBe(1);
    expect(result.totalCost).toBe(2);
  });

  it("does not apply caching to batch traffic", () => {
    const result = calculateCost(
      1000, 1000, 500, pricing, 0.5, 0.5
    );

    expect(result.inputCost).toBe(0.875);
    expect(result.totalCost).toBe(1.875);
  });

  it("rejects negative request counts", () => {
    expect(() =>
      calculateCost(-1000, 1000, 500, pricing)
    ).toThrow();
  });

  it("calculates separate caching and batch savings", () => {
    const result = calculateOptimizationBreakdown(
      1000,
      1000,
      500,
      {
        inputPerMillion: 1,
        outputPerMillion: 2,
        cachedInputPerMillion: 0.5,
        batchInputPerMillion: 0.5,
        batchOutputPerMillion: 1,
      },
      0.5,
      0.5
    );

    expect(result.originalCost).toBe(2);
    expect(result.afterCachingCost).toBe(1.75);
    expect(result.afterBatchCost).toBe(1.375);
    expect(result.cachingSavings).toBe(0.25);
    expect(result.batchSavings).toBe(0.375);
    expect(result.totalSavings).toBe(0.625);
  });

  it("does not double-count optimization savings", () => {
    const result = calculateOptimizationBreakdown(
      1000,
      1000,
      500,
      {
        inputPerMillion: 1,
        outputPerMillion: 2,
        cachedInputPerMillion: 0.5,
        batchInputPerMillion: 0.5,
        batchOutputPerMillion: 1,
      },
      0.5,
      0.5
    );

    expect(result.cachingSavings + result.batchSavings)
      .toBeCloseTo(result.originalCost - result.optimizedCost);
  });
});
