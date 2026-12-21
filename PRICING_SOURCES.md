# Pricing Sources

## Catalogue policy
The model catalogue is maintained in `src/app/lib/models.ts`. Each entry stores provider, model name, input/output rates, optional cached-input and batch rates, a source URL, and a verification date.

## Verification status
The current catalogue is a prototype dataset. The source field on each entry should be treated as a starting reference, not proof that every rate and model identifier has been independently rechecked for this submission.

Before relying on a price, verify the exact model identifier, standard input/output rates, cached-input rate, cache-write conditions, batch discount, context-window price tiers, currency, and effective date on the provider's official pricing page.

## Official pricing references
- OpenAI: https://openai.com/api/pricing/
- Anthropic: https://www.anthropic.com/pricing
- Google Gemini: https://ai.google.dev/gemini-api/docs/pricing
- Mistral: https://mistral.ai/pricing/
- DeepSeek: https://api-docs.deepseek.com/quick_start/pricing
- Groq: https://groq.com/pricing/

## Checked date
Catalogue entries include their own `verifiedDate` field. This document does not claim a fresh independent audit of every entry on the submission date. Pricing changes frequently; users should confirm rates with providers before making purchasing decisions.
