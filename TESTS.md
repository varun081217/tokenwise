# Tests

## Automated test suite
Run with:

```powershell
npx.cmd vitest run
npx.cmd tsc --noEmit
```

The repository currently contains two Vitest test files:
- `src/app/lib/cost.test.ts`
- `src/app/lib/optimizer.test.ts`

At the latest local verification reported by the developer, 2 test files and 18 tests passed.

## Coverage represented
- Standard input/output token cost arithmetic
- Prompt-cache savings and fallback pricing
- Separation of cache-eligible and batch traffic
- Negative request validation
- Cache and batch savings breakdown / no double-counting
- Cheaper model recommendations and tier filtering
- Unknown current model handling
- Routing share boundaries and routing savings
- Combined optimization totals and annualized savings

## Known test gaps
- LLM schema validation tests: not applicable yet; AI intake is not implemented.
- End-to-end browser tests: not currently automated.
- Provider pricing source freshness and benchmark-tier evidence are not automated.
- Add tests for malformed persisted localStorage data and empty provider catalogues before production.
