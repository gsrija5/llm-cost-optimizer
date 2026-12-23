# Pricing sources

All prices are USD per 1M tokens, list price, standard (non-priority) tier, short context.
Every number below is mirrored in `src/lib/engine/models.ts`. Prices were read from the official
page on the date shown. Re-check before each release: providers change rates often.

## OpenAI
- GPT-6.3 Astra: input $8.00 / output $40.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.2 Sol: input $2.00 / output $10.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna: input $0.10 / output $0.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Legacy (current-model only): GPT-4o $2.50 / $10.00, GPT-4.1 $2.00 / $8.00, GPT-4o mini $0.15 / $0.60 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching: Astra read $0.40 / 30-min write $10.00; Sol read $0.10 / write $2.50; Luna read $0.01 / write $0.125 — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Batch: Astra $4.00 / $20.00; Sol $1.00 / $5.00; Luna $0.05 / $0.25 — https://developers.openai.com/api/docs/pricing (Batch tab) — checked 2026-12-18
- Not modelled: requests above 272k input tokens use higher "Long context" rates.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Opus 5.5: input $4 / output $20 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2 / output $10 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.10 / output $0.50 for prompts up to 100k tokens ($0.50 / $2.50 above that) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching: 5-minute write 1.25x input, cache read per model (Fable 5.2 $0.20, Opus 5.5 $0.20, Sonnet 5.5 $0.10, Haiku 5.5 $0.01) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Batch: 50% off input and output; stacks with caching — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Tokenizer: Claude 4.7 and later models produce about 30% more tokens for the same text (modelled as a 1.3 factor) — https://platform.claude.com/docs/en/about-claude/pricing (FAQ) — checked 2026-12-18

## Google (Gemini API)
- Gemini 4 Carbon: input $4.00 / output $20.00; cache read $0.20; batch $2.00 / $10.00 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 4 Hydrogen: input $1.50 / output $7.50; cache read $0.075; batch $0.75 / $3.75 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 3.5 Flash-Lite: input $0.30 / output $2.50; cache read $0.03; batch $0.15 / $1.25 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Starting 2027-01-12, cache writes on Gemini 4 models cost 1.25x base input. The engine does not charge a write premium yet; update `models.ts` after that date.
- Not used: Gemini 3.8 / 3.6 Flash have promotional prices that double on 2027-01-01.

## Mistral
- Mistral Large 4: input $0.70 / output $2.10; cached input $0.07 — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral 5 Flash: input $0.21 / output $0.60; cached input $0.025 — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral 5 Nano: input $0.105 / output $0.30; cached input $0.0125 — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Batch: 50% off, per the Mistral pricing page — https://mistral.ai/fr/pricing — checked 2026-12-18. **Verify:** the batch table itself sits behind a toggle I could not read; the engine assumes 50% on every column.
- Other sources disagreed on Large 4 ($1.36 / $4.18 in a third-party guide that cites a launch promotion). The official docs page above was used.

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`): peak input $1.32 (cache hit $0.044) / output $3.96; off-peak $0.66 ($0.022) / $1.98 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash (`deepseek-flash`): peak input $0.30 (cache hit $0.006) / output $1.20; off-peak $0.15 ($0.003) / $0.60 — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek has no batch API. The engine uses PEAK as the standard price and OFF-PEAK (exactly half, 01:00-04:00 and 06:00-10:00 UTC on weekdays are peak) as the "can wait" price.

## Open-weight models hosted on Together AI
- Kimi K3.1 Pro: input $2.00 / output $10.00; cached $0.20 — https://docs.together.ai/docs/serverless/models — checked 2026-12-18
- GLM-5.3: input $1.26 / output $3.96; cached $0.234 — https://docs.together.ai/docs/serverless/models — checked 2026-12-18
- GLM-5.3 Flash: input $0.15 / output $0.50; cached $0.03 — https://docs.together.ai/docs/serverless/models — checked 2026-12-18
- Batch: **unverified.** Third-party comparisons say Together batch jobs run at half rate, but the official page above does not state it. The engine assumes 50%; confirm before launch.

## Meterline
- Committed capacity: flat 20% off list price. This is an assumption stated in the assignment brief, not a published price.

## Engine assumptions that are not prices
- Cache hit rate 90%, routing shares per task, and tier placements are judgement. See `src/lib/engine/assumptions.ts` and `MODEL_TIERS.md`.
