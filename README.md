LLM Cost Optimizer

A web app that estimates how much of an LLM bill is avoidable. Built as a take-home assignment for a fictional company, Meterline.

Live app: https://llm-cost-optimizer-five-cyan.vercel.app/

What it does
Takes your workload: model, requests per month, tokens, task type and quality requirement.
Estimates savings from model downgrade, routing, prompt caching, batch pricing and a committed-capacity discount, applied in a fixed order so nothing is counted twice.
Creates a shareable report link that does not show email or company name.
Saves leads and can email the report link.

The cost calculation is plain code and uses no AI.

Tech stack

Next.js, TypeScript, Tailwind CSS, Zod, Supabase, Resend, Vitest, Vercel.

Run locally
git clone https://github.com/gsrija5/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
Copy env.example to .env.local and fill in the values.
Run supabase/schema.sql in the Supabase SQL Editor, then allow the server role:
sql
grant usage on schema public to service_role;
grant all on table public.reports, public.leads to service_role;
grant usage, select on sequence public.leads_id_seq to service_role;
npm run dev and open http://localhost:3000
Tests

npm test

Known limitations
Email delivery works only for the project owner's address, because no sending domain is verified in Resend. The share link works for everyone.
The optional plain-English AI helper needs an ANTHROPIC_API_KEY. Without it the helper is switched off and the form works as normal.
Savings are estimates based on published list prices and stated assumptions. Test any model change on your own data.
More documents
PRICING_SOURCES.md
MODEL_TIERS.md
PROMPTS.md
TESTS.md
BUILD_LOG.md