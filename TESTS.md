# Tests (work in progress)

Run everything: `npm test` (Vitest). Files: `tests/engine.test.ts`, `tests/workload-form.test.ts`, `tests/intake.test.ts`.

Cost engine (15 tests):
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

Saved form state (4 tests, `tests/workload-form.test.ts`):
16. non-list or empty saved data falls back to defaults
17. tampered values (unknown model, out-of-range shares, negatives) are repaired
18. a valid line round-trips through storage unchanged
19. unusable lines are flagged before the engine runs; repaired lines never crash it

LLM output validation and abuse protection (11 tests, `tests/intake.test.ts`):
20. valid output accepted; gaps defaulted; unstated fields marked inferred
21. parsed lines run through the cost engine without throwing
22. markdown fences and extra prose around the JSON are tolerated
23. non-JSON replies rejected
24. an invented model id is rejected
25. out-of-range numbers, wrong types and unknown enum values rejected
26. `{"lines":[]}` reported as "empty"
27. every engine model id appears in the prompt (prompt cannot drift from prices)
28. rate limiter blocks after 8 calls per IP and recovers after the window
29. daily spend cap blocks at the limit and resets on the next UTC day
30. worst-case cost of one call stays tiny
