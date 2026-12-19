# Tests (work in progress)

Run everything: `npm test`  (Vitest). File: `tests/engine.test.ts`.

Cost engine (15 tests so far):
1. computes current monthly cost from published per-token prices
2. never recommends a model below the quality requirement
3. downgrades a frontier model for "good enough" work
4. **lever savings sum exactly to total savings (no double counting)**
5. **does not count caching savings on a model the engine just replaced**
6. skips caching and batch with no prefix or deferrable traffic
7. applies the 20% committed discount last
8. caching never increases cost, for every model
9. no routing when the user must stay frontier
10. rescales tokens by tokenizer across providers
11. already-cheapest setup is "efficient" with no invented savings
12. verdict thresholds ($1,000 Meterline call, $50 efficient)
13. at most three options, cheapest first
14. rejects invalid input
15. headline numbers aggregate per-line and per-lever totals

LLM-output validation tests: to be added with the intake feature (at least 2 required).
