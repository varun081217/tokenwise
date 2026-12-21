import { modelPricing, type ModelPricing } from "./models";
import {
  calculateCost,
  calculateOptimizationBreakdown,
} from "./cost";

export type ModelTier = "frontier" | "mid" | "small";

export type OptimizationWorkload = {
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

export type ModelRecommendation = {
  model: string;
  provider: string;
  tier: ModelTier;
  currentCost: number;
  recommendedCost: number;
  monthlySavings: number;
  reason: string;
  tradeoff: string;
};

const tierRank: Record<ModelTier, number> = {
  frontier: 3,
  mid: 2,
  small: 1,
};

// Provisional task-specific tier assignments.
// These must be evidence-checked in MODEL_TIERS.md before submission.
const modelTiers: Record<string, ModelTier> = {
  "GPT-6.3 Astra": "frontier",
  "GPT-6.2 Sol": "mid",
  "GPT-6 Luna": "small",
  "GPT-4.1": "frontier",

  "Claude Opus 5.5": "frontier",
  "Claude Sonnet 5.5": "mid",
  "Claude Haiku 5.5": "small",

  "Gemini 4 Carbon": "frontier",
  "Gemini 2.5 Flash": "mid",
  "Gemini 2.5 Flash-Lite": "small",

  "Mistral Large 4": "frontier",
  "Mistral Small 4": "mid",
  "Ministral 3 (3B)": "small",
  "DeepSeek V4.1 Flash": "small",
  "DeepSeek V4 Pro": "frontier",
  "GPT-OSS 120B (Groq)": "frontier",
};

function getTokenPricing(model: ModelPricing) {
  const batchRate = model.batchRates?.[0];

  return {
    inputPerMillion: model.inputPerMillion,
    outputPerMillion: model.outputPerMillion,
    cachedInputPerMillion: model.cachedInputPerMillion,
    batchInputPerMillion: batchRate?.inputPerMillion,
    batchOutputPerMillion: batchRate?.outputPerMillion,
  };
}

function requiredTier(quality: string): ModelTier {
  if (quality === "Must stay frontier") return "frontier";
  if (quality === "Good enough is fine") return "mid";
  return "small";
}

export function recommendModels(
  workload: OptimizationWorkload,
  limit = 3
): ModelRecommendation[] {
  const currentModel = modelPricing.find(
    (m) =>
      m.provider === workload.provider &&
      m.model === workload.model
  );

  if (!currentModel) return [];

  const minimumTier = requiredTier(workload.quality);

  const currentCost = calculateCost(
    workload.requests,
    workload.inputTokens,
    workload.outputTokens,
    getTokenPricing(currentModel),
    workload.repeatedPrefixShare,
    workload.batchEligibleShare
  ).totalCost;

  return modelPricing
    .filter((model) => {
      const tier = modelTiers[model.model];

      return (
        tier !== undefined &&
        tierRank[tier] >= tierRank[minimumTier]
      );
    })
    .map((model) => {
      const cost = calculateCost(
        workload.requests,
        workload.inputTokens,
        workload.outputTokens,
        getTokenPricing(model),
        workload.repeatedPrefixShare,
        workload.batchEligibleShare
      ).totalCost;

      const tier = modelTiers[model.model];

      return {
        model: model.model,
        provider: model.provider,
        tier,
        currentCost,
        recommendedCost: cost,
        monthlySavings: currentCost - cost,
        reason: `Meets the selected ${minimumTier} quality floor and has a lower estimated monthly token cost.`,
        tradeoff: "Provider quality, latency, and feature behavior can differ; validate with representative prompts before switching.",
      };
    })
    .filter((item) => item.monthlySavings > 0)
    .sort(
      (a, b) => a.recommendedCost - b.recommendedCost
    )
    .slice(0, limit);
}

export type RoutingResult = {
  originalCost: number;
  routedCost: number;
  routingSavings: number;
  routedModel: string;
  routedProvider: string;
  routedShare: number;
};

export function calculateRoutingSavings(
  workload: OptimizationWorkload,
  routedShare = 0.7
): RoutingResult | null {
  if (
    !Number.isFinite(routedShare) ||
    routedShare < 0 ||
    routedShare > 1
  ) {
    throw new Error("Invalid routing share");
  }

  const currentModel = modelPricing.find(
    (model) =>
      model.provider === workload.provider &&
      model.model === workload.model
  );

  if (!currentModel) return null;

  const recommendation = recommendModels(workload, 1)[0];

  if (!recommendation) return null;

  const routedModel = modelPricing.find(
    (model) =>
      model.provider === recommendation.provider &&
      model.model === recommendation.model
  );

  if (!routedModel) return null;

  const originalCost = calculateCost(
    workload.requests,
    workload.inputTokens,
    workload.outputTokens,
    getTokenPricing(currentModel),
    workload.repeatedPrefixShare,
    workload.batchEligibleShare
  ).totalCost;

  const routedRequests = workload.requests * routedShare;
  const originalRequests = workload.requests - routedRequests;

  const routedCost = calculateCost(
    routedRequests,
    workload.inputTokens,
    workload.outputTokens,
    getTokenPricing(routedModel),
    workload.repeatedPrefixShare,
    workload.batchEligibleShare
  ).totalCost +
    calculateCost(
      originalRequests,
      workload.inputTokens,
      workload.outputTokens,
      getTokenPricing(currentModel),
      workload.repeatedPrefixShare,
      workload.batchEligibleShare
    ).totalCost;

  return {
    originalCost,
    routedCost,
    routingSavings: originalCost - routedCost,
    routedModel: routedModel.model,
    routedProvider: routedModel.provider,
    routedShare,
  };
}

export type CombinedOptimizationResult = {
  originalCost: number;
  afterModelChangeCost: number;
  afterCachingCost: number;
  optimizedCost: number;
  modelDowngradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  totalSavings: number;
  annualSavings: number;
  selectedModel: string;
  selectedProvider: string;
};

export function calculateCombinedOptimization(
  workload: OptimizationWorkload
): CombinedOptimizationResult | null {
  const currentModel = modelPricing.find(
    (model) =>
      model.provider === workload.provider &&
      model.model === workload.model
  );

  if (!currentModel) return null;

  // Find the cheapest eligible model.
  const recommendation = recommendModels(workload, 1)[0];

  const selectedModel = recommendation
    ? modelPricing.find(
        (model) =>
          model.provider === recommendation.provider &&
          model.model === recommendation.model
      ) ?? currentModel
    : currentModel;

  // Original cost without optimization.
  const originalCost = calculateCost(
    workload.requests,
    workload.inputTokens,
    workload.outputTokens,
    getTokenPricing(currentModel)
  ).totalCost;

  // Apply model change, caching and batch sequentially.
  const breakdown = calculateOptimizationBreakdown(
    workload.requests,
    workload.inputTokens,
    workload.outputTokens,
    getTokenPricing(selectedModel),
    workload.repeatedPrefixShare,
    workload.batchEligibleShare
  );

  const modelDowngradeSavings =
    originalCost - breakdown.originalCost;

  const totalSavings =
    originalCost - breakdown.optimizedCost;

  return {
    originalCost,
    afterModelChangeCost: breakdown.originalCost,
    afterCachingCost: breakdown.afterCachingCost,
    optimizedCost: breakdown.optimizedCost,
    modelDowngradeSavings,
    cachingSavings: breakdown.cachingSavings,
    batchSavings: breakdown.batchSavings,
    totalSavings,
    annualSavings: totalSavings * 12,
    selectedModel: selectedModel.model,
    selectedProvider: selectedModel.provider,
  };
}