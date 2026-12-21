# TokenWise — LLM Cost Optimizer

TokenWise is a prototype for developers and engineering teams who want to estimate monthly LLM API spend across multiple workloads. It compares model alternatives and estimates savings from model selection, prompt caching, batch processing, and a separate smart-routing scenario.

## Current capabilities
- Add multiple workloads with provider, model, request volume, token volume, task, quality preference, and optimization shares.
- Persist workload entries in browser localStorage.
- Estimate token costs using the local model catalogue.
- Compare cheaper eligible model alternatives.
- Show cache and batch savings separately, with a separate routing scenario.
- Calculate combined model-change, caching, and batch optimization estimates.
- Run deterministic unit tests for cost and optimizer logic.

## Run locally
Requirements: Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## Validation
```bash
npx tsc --noEmit
npx vitest run
npm run lint
npm run build
```

## Environment variables
No environment variables are required by the current client-side prototype. No LLM provider key, database, or email provider is currently configured.

## Architecture and decisions
See [ARCHITECTURE.md](./ARCHITECTURE.md), [MODEL_TIERS.md](./MODEL_TIERS.md), [PRICING_SOURCES.md](./PRICING_SOURCES.md), and [TESTS.md](./TESTS.md).

Key decisions:
1. Use deterministic TypeScript for pricing arithmetic and optimization calculations.
2. Keep cost logic separate from the React page.
3. Store draft workloads locally to avoid requiring account creation.
4. Treat routing as a separate scenario rather than adding its savings to caching/batch.
5. Mark quality tiers and catalogue prices as requiring independent evidence verification.

## Screenshots and demo
Add at least three screenshots and a short demo recording before final hand-in. No verified screenshot or demo asset is currently committed in this repository.

## Deployment
No production deployment URL is verified in this README. Add the actual deployed URL after confirming it loads in an incognito browser.

## Important limitations
This is an MVP prototype, not a production-ready cost advisor. The pricing catalogue and model identifiers need official-source verification; model quality tiers are provisional; AI natural-language intake, server-side storage, email delivery, rate limiting, public shareable reports, dynamic Open Graph images, and customer interviews are not implemented. Savings are estimates, not guarantees.

## Screenshots

### Workload Input
![Workload Input](./screenshots/01-workload-input.png)

### Optimization Results
![Optimization Results](./screenshots/02-optimization-results.png)

### Combined Optimization
![Combined Optimization](./screenshots/03-combined-optimization.png)
