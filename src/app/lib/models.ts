export type PricingRate = {
  name: string;
  inputPerMillion: number;
  outputPerMillion: number;
  cachedInputPerMillion?: number;
  condition?: string;
};

export type BatchRate = {
  window: string;
  inputPerMillion: number;
  outputPerMillion: number;
};

export type ModelPricing = {
  id: string;
  provider: string;
  model: string;

  inputPerMillion: number;
  outputPerMillion: number;

  cachedInputPerMillion?: number;
  cacheWriteRates?: {
    retention: string;
    pricePerMillion: number;
  }[];
  batchRates?: BatchRate[];

  additionalRates?: PricingRate[];

  source: string;
  verifiedDate: string;
};

export const modelPricing: ModelPricing[] = [
  {
    id: "openai-gpt-4-1-legacy",
    provider: "OpenAI",
    model: "GPT-4.1",
    inputPerMillion: 1.5,
    outputPerMillion: 6,
    cachedInputPerMillion: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedDate: "2026-12-19",
  },
  {
    id: "gpt-6.3-astra",
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    inputPerMillion: 8,
    outputPerMillion: 40,
    cachedInputPerMillion: 0.40,
    cacheWriteRates: [
      {
        retention: "30m",
        pricePerMillion: 10,
      },
      {
        retention: "12h",
        pricePerMillion: 20,
      },
    ],
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "gpt-6.2-sol",
    provider: "OpenAI",
    model: "GPT-6.2 Sol",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.10,
    cacheWriteRates: [
      {
        retention: "30m",
        pricePerMillion: 2.50,
      },
      {
        retention: "12h",
        pricePerMillion: 5,
      },
    ],
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "gpt-6-luna",
    provider: "OpenAI",
    model: "GPT-6 Luna",
    inputPerMillion: 0.10,
    outputPerMillion: 0.50,
    cachedInputPerMillion: 0.01,
    cacheWriteRates: [
      {
        retention: "30m",
        pricePerMillion: 0.125,
      },
      {
        retention: "12h",
        pricePerMillion: 0.25,
      },
    ],
    source: "https://developers.openai.com/api/docs/pricing",
    verifiedDate: "2026-12-16",
  },
    {
    id: "claude-opus-5.5",
    provider: "Anthropic",
    model: "Claude Opus 5.5",
    inputPerMillion: 4,
    outputPerMillion: 20,
    cachedInputPerMillion: 0.20,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "claude-sonnet-5.5",
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    inputPerMillion: 2,
    outputPerMillion: 10,
    cachedInputPerMillion: 0.10,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "claude-haiku-5.5",
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    inputPerMillion: 0.10,
    outputPerMillion: 0.50,
    cachedInputPerMillion: 0.01,
    additionalRates: [
      {
        name: "Prompts over 100K tokens",
        inputPerMillion: 0.50,
        outputPerMillion: 2.50,
        cachedInputPerMillion: 0.05,
        condition: "Applies when prompt exceeds 100,000 tokens.",
      },
    ],
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    verifiedDate: "2026-12-16",
  },
    {
    id: "gemini-4-carbon",
    provider: "Google",
    model: "Gemini 4 Carbon",
    inputPerMillion: 4,
    outputPerMillion: 20,
    cachedInputPerMillion: 0.20,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "gemini-2.5-flash",
    provider: "Google",
    model: "Gemini 2.5 Flash",
    inputPerMillion: 0.30,
    outputPerMillion: 2.50,
    cachedInputPerMillion: 0.03,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "gemini-2.5-flash-lite",
    provider: "Google",
    model: "Gemini 2.5 Flash-Lite",
    inputPerMillion: 0.10,
    outputPerMillion: 0.40,
    cachedInputPerMillion: 0.01,
    source: "https://ai.google.dev/gemini-api/docs/pricing",
    verifiedDate: "2026-12-16",
  },
    {
    id: "mistral-large-4",
    provider: "Mistral",
    model: "Mistral Large 4",
    inputPerMillion: 0.70,
    outputPerMillion: 2.10,
    cachedInputPerMillion: 0.07,
    batchRates: [
      {
        window: "24h",
        inputPerMillion: 0.35,
        outputPerMillion: 1.05,
      },
    ],
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "mistral-small-4",
    provider: "Mistral",
    model: "Mistral Small 4",
    inputPerMillion: 0.15,
    outputPerMillion: 0.60,
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "ministral-3-3b",
    provider: "Mistral",
    model: "Ministral 3 (3B)",
    inputPerMillion: 0.10,
    outputPerMillion: 0.10,
    source: "https://docs.mistral.ai/inference/pricing",
    verifiedDate: "2026-12-16",
  },
  {
    id: "deepseek-flash",
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    inputPerMillion: 0.30,
    outputPerMillion: 1.20,
    cachedInputPerMillion: 0.006,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedDate: "2026-12-19",
  },
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    model: "DeepSeek V4 Pro",
    inputPerMillion: 1.32,
    outputPerMillion: 3.96,
    cachedInputPerMillion: 0.044,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    verifiedDate: "2026-12-19",
  },
  {
    id: "groq-gpt-oss-120b",
    provider: "Groq",
    model: "GPT-OSS 120B (Groq)",
    inputPerMillion: 0.33,
    outputPerMillion: 0.71,
    source: "https://console.groq.com/docs/models",
    verifiedDate: "2026-12-21",
  },
];
