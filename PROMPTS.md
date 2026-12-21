# Prompts

## Current status
The natural-language AI workload intake described in the assignment has not been implemented. Therefore, there is no production prompt or structured-output schema currently used by the application.

## Planned system prompt
You convert a user's description of LLM API usage into structured workload records. Extract only facts explicitly stated. Do not invent a provider, model, request volume, token count, task, quality requirement, cache share, or batch share. For every missing field, return null and mark it as inferred/missing for user review. Return JSON only matching the supplied schema. Never calculate prices or savings.

## Planned safety and validation
- Validate output server-side against a strict schema.
- Reject unknown providers/models and out-of-range numeric fields.
- Require user review and editing before calculations.
- On timeout, invalid JSON, schema failure, or provider error, preserve the manual form and explain that AI intake is unavailable.
- Keep provider API keys server-side; impose request-size, per-IP, and daily-spend limits.

## Failed approaches
No AI intake experiments have been run in this repository yet.
