# Model quality tiers

Tier scale per task: **1** frontier, **2** strong (production-grade), **3** economy, **4** not suitable.
Quality requirement maps to the worst acceptable tier: "must stay frontier" = 1, "good enough is fine" = 2, "cheapest that works" = 3.
Placements live in `src/lib/engine/models.ts` (`tiers`). The column order is chat, classification, summarisation, code, RAG, agentic.

## Honest status of the evidence

These models launched recently and I did not find a public leaderboard covering all of them in this pass.
So each placement below rests on the **provider's own description of the model's intended use**, plus a
deliberately conservative rule: only the top models of the three frontier labs (OpenAI, Anthropic, Google)
are tier 1. Everything else is capped at tier 2, even when it is priced like a flagship.

**Before submitting, add at least one independent benchmark link per row** (for example an Artificial
Analysis model page or a provider eval table) and move any placement the data contradicts. Rows marked
"judgement" have no benchmark behind them yet.

## Placements

| Model | Tiers (chat, class., summ., code, RAG, agentic) | Source | Basis |
|---|---|---|---|
| GPT-6.3 Astra | 1,1,1,1,1,1 | https://developers.openai.com/api/docs/pricing | Top of OpenAI's flagship table. Judgement: no benchmark linked. |
| GPT-6.2 Sol | 2,2,2,2,2,2 | same | Mid row of the same table. Judgement. |
| GPT-6 Luna | 3,2,3,3,3,4 | same | Cheapest row. Judgement. |
| Claude Fable 5.2 | 1,1,1,1,1,1 | https://platform.claude.com/docs/en/models/fable-5-2/overview | Anthropic describes it for demanding reasoning and long-horizon agentic work. |
| Claude Opus 5.5 | 1,1,1,1,1,1 | https://platform.claude.com/docs/en/models/opus-5-5/overview | Described for long-running agentic coding and knowledge work. |
| Claude Sonnet 5.5 | 2,2,2,2,2,2 | https://platform.claude.com/docs/en/models/sonnet-5-5/overview | Described as the best balance of speed and intelligence. Could be tier 1 for code; kept at 2 pending evidence. |
| Claude Haiku 5.5 | 3,2,3,3,3,4 | https://platform.claude.com/docs/en/models/haiku-5-5/overview | Described for high-volume, latency-sensitive classification, extraction and routing, hence tier 2 for classification only. |
| Gemini 4 Carbon | 1,1,1,1,1,1 | https://ai.google.dev/gemini-api/docs/models/gemini-4-carbon | Google calls it its most capable reasoning model. |
| Gemini 4 Hydrogen | 2,2,2,2,2,2 | https://ai.google.dev/gemini-api/docs/models/gemini-4-hydrogen | Described for everyday coding and agentic workflows. |
| Gemini 3.5 Flash-Lite | 3,2,3,3,3,4 | https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite | Described for high-volume agentic tasks, translation and simple data processing. |
| Mistral Large 4 | 2,2,2,2,2,2 | https://docs.mistral.ai/models/mistral-large-4-0 | Mistral's flagship, but capped at tier 2 by the conservative rule. Judgement. |
| Mistral 5 Flash | 2,2,2,3,2,3 | https://docs.mistral.ai/models/mistral-5-flash | Mid-priced row. Code and agentic lowered by judgement. |
| Mistral 5 Nano | 3,2,3,3,3,4 | https://docs.mistral.ai/models/mistral-5-nano | Cheapest row. Judgement. |
| DeepSeek V4 Pro | 2,2,2,2,2,2 | https://api-docs.deepseek.com/quick_start/pricing | Open-weight lab flagship, capped at tier 2. Judgement. |
| DeepSeek V4.1 Flash | 3,2,3,3,3,3 | same | Cheaper sibling. Judgement. |
| Kimi K3.1 Pro (Together) | 2,2,2,2,2,2 | https://docs.together.ai/docs/serverless/models | Listed as the top Moonshot model on Together. Capped at tier 2. Judgement. |
| GLM-5.3 (Together) | 2,2,2,2,2,3 | same | Judgement. |
| GLM-5.3 Flash (Together) | 3,2,3,3,3,4 | same | Judgement. |
| GPT-4o, GPT-4.1 (legacy) | 2,2,2,2,2,3 | https://developers.openai.com/api/docs/pricing | Current-model only; never recommended. Judgement. |
| GPT-4o mini (legacy) | 3,2,3,4,3,4 | same | Current-model only; never recommended. Judgement. |

## Where judgement is unavoidable

- **Small models on classification get tier 2.** Providers position their small models for classification and
  extraction. This is the placement that drives the biggest savings, so it is the first one to test against
  your own data.
- **Agentic work is harsh on small models (tier 4).** Multi-step tool use compounds small errors.
- **"Cheapest that works" still means tier 3 or better.** Tier 4 models are never suggested for a task.
- **Tier 1 is limited to three labs.** This protects users who say "must stay frontier"; it may under-credit strong open-weight models.
