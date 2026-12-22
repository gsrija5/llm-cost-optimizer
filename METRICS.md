# Metrics

## North Star
**Qualified estimates per month:** completed estimates showing at least $1,000 a month in possible savings.

Meterline built this tool to find teams with large, inefficient workloads. A qualified estimate shows that a visitor got value and may be a buyer. Daily active users would not help, because most people will use the tool only a few times a year.

## Three input metrics
1. **Completion rate:** the share of visitors who reach the results page. A low rate suggests the form is too hard or the page does not explain its value.
2. **Qualified share:** the share of completed estimates with at least $1,000 in monthly savings. This shows whether we are reaching the right audience.
3. **Save or share rate:** the share of completed estimates where the user saves, emails or shares a report. This suggests the result is trusted and useful enough to keep.

## What I would instrument first
These events are not tracked yet. I would add them in this order:
1. Page visit
2. Calculate button clicked
3. Results shown, with a savings band
4. Report link created or emailed
5. Call with Meterline requested

I would record the traffic source so channels can be compared. I would not put email addresses or prompt text into analytics.

## What would make me change direction
After 200 completed estimates:
- If fewer than 5% are qualified, I would change the target audience and channels towards companies with higher API spend.
- If more than 5% are qualified but fewer than 10% of those request a call, I would interview users and change the results page and call offer.

If fewer than 30% of visitors complete an estimate after the first 200 visits, I would simplify the form before spending more effort on promotion.

These thresholds are starting assumptions and should be revised with real data.