# TokenWise Architecture

## Product
TokenWise estimates monthly LLM API spend and compares deterministic optimization scenarios for developers and teams operating multiple AI workloads.

## Current architecture
```text
Browser (Next.js client page)
  ├── Workload form
  ├── localStorage persistence
  ├── Model pricing catalogue (src/app/lib/models.ts)
  └── Deterministic optimization
       ├── cost.ts: token, cache and batch arithmetic
       └── optimizer.ts: tier filtering, alternatives, routing and combined scenario
```

## Data flow
1. A visitor enters provider, model, request volume, average input/output tokens, task, quality requirement and optimization-eligibility shares.
2. Workloads are stored in browser localStorage.
3. The cost engine calculates estimated token spend.
4. The optimizer compares eligible catalogue entries and calculates model-change, caching, batch and routing scenarios.
5. The dashboard displays per-workload recommendations and savings.

## Stack decisions
- Next.js and React provide the application UI and routing foundation.
- TypeScript makes workload and pricing structures explicit.
- Deterministic TypeScript performs cost and recommendation calculations; an LLM is not used to invent prices or calculate savings.
- Vitest tests cost and optimizer functions.

## Current limitations
- Workloads are browser-local; there is no account, database, server-side report persistence, or email delivery.
- The current catalogue is incomplete and its prices/model availability require final official-source verification.
- Quality tiers are provisional and not yet task-specific benchmark-backed classifications.
- AI natural-language intake, server-side rate limiting and public report sharing are not implemented.

## Scaling plan for 10,000 reports/day
Move workload persistence and report generation to server routes backed by Postgres. Use indexed report IDs and short-lived signed/public read tokens. Cache versioned pricing catalogues. Keep optimization deterministic and stateless. Queue transactional email delivery. Apply per-IP and per-account limits, input-size limits, provider timeouts, and a hard daily LLM budget before enabling AI intake. Add observability for latency, errors, spend, and report-generation volume. This is a proposed architecture, not a currently deployed capability.
