# Model Quality Tiers

## Current implementation
The optimizer currently assigns provisional `frontier`, `mid`, and `small` tiers in `src/app/lib/optimizer.ts`. These are broad working labels, not independently verified quality claims.

## Important limitation
The assignment requires evidence-backed tiers for each task type (chat, classification/extraction, summarisation, code generation, RAG/Q&A, and agentic/multi-step). That task-specific evidence matrix is not complete in this submission. Do not interpret the current tiers as a benchmark result or a guarantee of equivalent output quality.

## Validation required before production
For each model/task pairing, record:
- benchmark or leaderboard and direct URL
- benchmark date and evaluation conditions
- quality threshold used
- known limitations and context-window constraints
- human evaluation or task-specific acceptance test

A lower-cost model should only be selected after the user validates output quality on representative prompts and data. Model recommendations are estimates, not guarantees.
