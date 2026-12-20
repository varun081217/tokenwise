
import type { ModelPricing } from "./models";

export type TokenPricing = Pick<
  ModelPricing,
  "inputPerMillion" | "outputPerMillion" | "cachedInputPerMillion"
> & {
  batchInputPerMillion?: number;
  batchOutputPerMillion?: number;
};

export type CostResult = {
  inputCost: number;
  outputCost: number;
  totalCost: number;
};

export function calculateCost(
  requests: number,
  inputTokensPerRequest: number,
  outputTokensPerRequest: number,
  pricing: TokenPricing,
  repeatedPrefixShare: number = 0,
  batchEligibleShare: number = 0
): CostResult {
  if (
    !Number.isFinite(requests) ||
    !Number.isFinite(inputTokensPerRequest) ||
    !Number.isFinite(outputTokensPerRequest) ||
    !Number.isFinite(pricing.inputPerMillion) ||
    !Number.isFinite(pricing.outputPerMillion) ||
    requests < 0 ||
    inputTokensPerRequest < 0 ||
    outputTokensPerRequest < 0 ||
    pricing.inputPerMillion < 0 ||
    pricing.outputPerMillion < 0 ||
    (pricing.cachedInputPerMillion !== undefined &&
      (!Number.isFinite(pricing.cachedInputPerMillion) ||
        pricing.cachedInputPerMillion < 0)) ||
    (pricing.batchInputPerMillion !== undefined &&
      (!Number.isFinite(pricing.batchInputPerMillion) ||
        pricing.batchInputPerMillion < 0)) ||
    (pricing.batchOutputPerMillion !== undefined &&
      (!Number.isFinite(pricing.batchOutputPerMillion) ||
        pricing.batchOutputPerMillion < 0)) ||
    !Number.isFinite(repeatedPrefixShare) ||
    repeatedPrefixShare < 0 ||
    repeatedPrefixShare > 1 ||
    !Number.isFinite(batchEligibleShare) ||
    batchEligibleShare < 0 ||
    batchEligibleShare > 1
  ) {
    throw new Error("Invalid cost calculation input");
  }

  const totalInputTokens = requests * inputTokensPerRequest;

  const totalOutputTokens = requests * outputTokensPerRequest;

  const batchInputTokens = totalInputTokens * batchEligibleShare;
  const batchOutputTokens = totalOutputTokens * batchEligibleShare;

  const realtimeInputTokens = totalInputTokens - batchInputTokens;
  const realtimeOutputTokens = totalOutputTokens - batchOutputTokens;

  const cachedInputTokens = realtimeInputTokens * repeatedPrefixShare;
  const uncachedInputTokens = realtimeInputTokens - cachedInputTokens;

  const cachedRate =
    pricing.cachedInputPerMillion ?? pricing.inputPerMillion;

  const batchInputRate =
    pricing.batchInputPerMillion ?? pricing.inputPerMillion;

  const inputCost =
    (uncachedInputTokens / 1_000_000) * pricing.inputPerMillion +
    (cachedInputTokens / 1_000_000) * cachedRate +
    (batchInputTokens / 1_000_000) * batchInputRate;

  const batchOutputRate =
    pricing.batchOutputPerMillion ?? pricing.outputPerMillion;

  const outputCost =
    (realtimeOutputTokens / 1_000_000) * pricing.outputPerMillion +
    (batchOutputTokens / 1_000_000) * batchOutputRate;

  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}

export type OptimizationBreakdown = {
  originalCost: number;
  afterCachingCost: number;
  afterBatchCost: number;
  cachingSavings: number;
  batchSavings: number;
  totalSavings: number;
  optimizedCost: number;
};

export function calculateOptimizationBreakdown(
  requests: number,
  inputTokensPerRequest: number,
  outputTokensPerRequest: number,
  pricing: TokenPricing,
  repeatedPrefixShare: number,
  batchEligibleShare: number
): OptimizationBreakdown {
  // Original cost without any optimization
  const originalCost = calculateCost(
    requests,
    inputTokensPerRequest,
    outputTokensPerRequest,
    pricing
  ).totalCost;

  // Apply prompt caching only
  const afterCachingCost = calculateCost(
    requests,
    inputTokensPerRequest,
    outputTokensPerRequest,
    pricing,
    repeatedPrefixShare,
    0
  ).totalCost;

  // Apply caching and batch processing together
  const afterBatchCost = calculateCost(
    requests,
    inputTokensPerRequest,
    outputTokensPerRequest,
    pricing,
    repeatedPrefixShare,
    batchEligibleShare
  ).totalCost;

  const cachingSavings = originalCost - afterCachingCost;
  const batchSavings = afterCachingCost - afterBatchCost;

  return {
    originalCost,
    afterCachingCost,
    afterBatchCost,
    cachingSavings,
    batchSavings,
    totalSavings: cachingSavings + batchSavings,
    optimizedCost: afterBatchCost,
  };
}
