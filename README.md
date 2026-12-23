LLM Cost Optimizer

A free web app that estimates how much of an LLM API bill is avoidable. It is for founders and engineers who pay for LLM APIs and want to compare cheaper options. Built as a take-home assignment for Meterline, a fictional company.

Live app: https://llm-cost-optimizer-five-cyan.vercel.app/

Demo video: https://drive.google.com/file/d/1qSWTSa9PQ9Brh998mvN7bybpXMsztJix/view?usp=sharing

Screenshots

Workload form Savings results Save and share a report

Quick start
Install and run locally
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
Deploy

Import the GitHub repository into Vercel, add the environment variables below, and deploy. Redeploy after changing a variable.

Environment variables
Name	Purpose
SUPABASE_URL	Database address
SUPABASE_SERVICE_ROLE_KEY	Supabase secret key, server only
RESEND_API_KEY	Sends report emails
RESEND_FROM	Sender address
NEXT_PUBLIC_SITE_URL	Public site address for share links
ANTHROPIC_API_KEY	Optional AI form filling
INTAKE_MODEL	Model used by the AI helper
INTAKE_DAILY_CAP_USD	Daily AI spend limit
Tests

npm test

Decisions
Plain code for the math, not AI. The same input always gives the same result and can be tested. The trade-off is that prices and rules must be updated by hand.
AI only fills the form. The user reviews the values before calculating. This adds a step but avoids trusting a wrong guess.
Levers are applied in a fixed order. Downgrade, routing, caching, batch, then committed discount, so savings are not counted twice. A different order would split the savings differently.
The server recalculates saved reports. Numbers sent by the browser are not trusted, at the cost of doing the calculation twice.
In-memory rate limits and spend cap. This is simple, but each server instance counts separately, so a shared store would be needed for real traffic.
Known limitations
Email is delivered only to the project owner's address, because no sending domain is verified in Resend. The share link works for everyone.
The AI helper is switched off on the live site without an API key. The form still works.
Savings are estimates. Test any model change on your own data.
More documents

Architecture, Build log, Pricing sources, Model tiers, Prompts, Tests, Retrospective