# Architecture

## Flow
1. The visitor fills in workload lines in the browser. The form is saved in the browser so a reload keeps it.
2. The cost engine (`src/lib/engine`) calculates savings. It is plain TypeScript and uses no AI.
3. When the visitor asks for a link or email, `POST /api/reports` recalculates the report on the server, saves it in Supabase and returns a link.
4. `/r/[id]` shows the saved report with its share preview image.

The optional `POST /api/intake` turns a plain-English description into form lines using an Anthropic model. Its output is validated before use.

## Main parts
| Path | Purpose |
|---|---|
| `src/components` | Form, results, chart and save panel |
| `src/lib/engine` | Prices, assumptions and savings levers |
| `src/lib/intake` | Prompt, output schema, parsing and limits |
| `src/lib/reports` | Lead validation, storage, email and public report |
| `supabase/schema.sql` | `reports` and `leads` tables |

## Decisions
- Server recalculates: numbers sent by the browser are not trusted.
- Privacy: line labels are removed from saved reports. Contact details are kept only in `leads`.
- Database access: row level security is on with no public policies. Only the server's secret key is used.
- Failures: if email fails, the report and link are still saved.
- Abuse protection: hidden form field for bots, input size limits and per-IP rate limits.

## Limitations
- Rate limits and the daily AI spend cap are held in memory, per server instance. A shared store would be needed at higher traffic.
- Prices are stored in code and must be updated by hand.