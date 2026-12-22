# Build Log

## Day 1 — 2026-12-18
**Hours worked:** X
**Shipped today:** Created the Next.js + TypeScript + Tailwind project and a public GitHub repo. Built a first workload input form (requests, tokens, model) and pushed it.
**Learned:** git picked up an old repo in my home folder, so I had to run git init inside the project. Git also needed my name and email before the first commit.
**Stuck on:** The components folder was in the wrong place (inside src/app), which caused a "module not found" build error. Moved it to src/components.
**Tomorrow:** Read the full assignment, research current model prices, and build the cost engine.

## Day 2 — 2026-12-19
**Hours worked:** X
**Shipped today:** Cost engine in src/lib/engine: prices for 6 providers, a model downgrade lever, routing, caching, batch and the 20% committed discount, applied in a fixed order so savings are not double counted. 15 passing tests. PRICING_SOURCES.md and MODEL_TIERS.md drafts.
**Learned:** Providers change prices often, so every price needs a source and a date. Claude's newer tokenizer makes about 30% more tokens, which affects cross-provider comparisons.
**Stuck on:** My project was inside OneDrive (path was OneDrive\Desktop, not Desktop). npm install vitest failed on a peer dependency conflict until I pinned vitest@2.1.9. MODEL_TIERS.md still has no independent benchmark links.
**Tomorrow:** Multi-line workload form that survives page reloads, then the results page.

## Day 3 — 2026-12-20
**Hours worked:** 
**Shipped today:** Multi-line workload form with saved state and a results page. Plain-English intake with schema validation, fallback and spend limits. Saved reports, lead capture, email link and a shareable page with a preview image.
**Learned:** 
**Stuck on:** 
**Tomorrow:** 

## Day 4 — 2026-12-21
**Hours worked:** 
**Shipped today:** No commits.
**Learned:** 
**Stuck on:** 
**Tomorrow:** 

## Day 5 — 2026-12-22
**Hours worked:** 
**Shipped today:** Fixed the type check in CI and the page title. Set up Supabase and Resend, added environment variables on Vercel and tested saving and email on the live site. Matched rounding in the email and preview image. Restored the AI intake route, which had been overwritten with the reports code. Wrote the README.
**Learned:** 
**Stuck on:** 
**Tomorrow:**