# Architecture

## System diagram
```mermaid
flowchart LR
  U[Browser] -->|plain English| I[POST /api/intake]
  I --> A[Anthropic model]
  I -->|validated lines| U
  U --> E[Cost engine]
  U -->|lines and contact| R[POST /api/reports]
  R --> E2[Cost engine on server]
  R --> DB[(Supabase)]
  R --> M[Resend email]
  V[Visitor] --> P[/r/id page and OG image/]
  P --> DB
```

## Data flow: plain English to final report
1. The user types a description. `/api/intake` checks its length, the rate limit and the daily spend cap.
2. The model returns JSON, which is checked against a schema. Guessed values are marked for review.
3. The values fill the form. The user checks and edits them.
4. The cost engine calculates the results in the browser. No AI is used.
5. To save, `/api/reports` recalculates on the server, stores a report without names or labels, and returns a link.
6. If an email was given, the lead is stored and Resend sends the link.

If the AI helper is off or fails, the user fills the form by hand. The live site currently has no API key, so the helper is off there.

## Why this stack
- **Next.js:** pages, server routes and preview images in one project.
- **TypeScript:** catches wrong field names and types in the cost calculations.
- **Tailwind:** quick styling without a dashboard template.
- **Supabase:** hosted Postgres with a free plan.
- **Resend:** a simple email API with a free plan.
- **Vercel:** deploys from GitHub.
- **Vitest:** fast tests for the engine and validation.

## Keeping LLM cost and latency bounded
- Only the form filling uses an LLM, with a small model by default.
- Input is limited to 1,500 characters and output tokens are capped.
- 8 requests per IP per hour.
- A daily spend cap, $1 by default. When reached, the manual form is used.
- A 15 second timeout.

The counters are held in memory per server instance, so they are not a hard global limit. A spend limit in the provider's console is needed as well.

## Handling 10,000 reports a day
That is about 7 per minute on average, with higher peaks.
- Move rate limits and the spend cap to a shared store such as Redis.
- Send emails through a queue with retries, using a verified domain and a paid email plan.
- Cache public report pages and preview images, since saved reports do not change.
- Delete or archive old reports and watch database size.
- Add error monitoring and alerts.
