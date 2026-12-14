# One in a Brandillion

Krillion-style brand trivia game. It's the PR teaser for Brandholics, the brand quiz of Brainvista (GIM's quiz club). Players get 7 random prompts, 25 seconds each, and rarer correct brands score more. Deployed on Vercel.

## Files

- `index.html`: the whole game. Plain HTML, CSS and JS in one file. No build step, no framework.
- `prompts.json`: all game data. Loaded by the page and by the API.
- `api/answer.js`: Vercel serverless function. Counts valid answers in Upstash Redis for live rarity.
- `api/track.js`, `api/stats.js`, `stats.html`: anonymous game events and the private `/stats` page (needs `STATS_KEY`).
- `scripts/validate.js`: data checks. Must pass before any commit that touches `prompts.json`.
- `REPORT.md`: research log, sources and open questions.
- `README.md`: deploy steps for humans.

## Commands

- Serve locally: `python3 -m http.server 8000` then open http://localhost:8000 (the API returns 404 locally, and the game falls back to curated tiers, which is expected)
- Validate data: `node scripts/validate.js`
- Full local stack with the API: `npx vercel dev`
- Deploy: `npx vercel --prod`

## prompts.json rules

- Prompt shape: `{ "id", "q", "a": [six tier arrays], "traps": { "wrong answer": "reply" } }`
- Entry format: `"Display Name|alias|alias"`. The first part is canonical.
- NEVER rename or remove an existing display name. Redis counts are keyed on it. Add aliases instead.
- NEVER change an existing prompt `id`.
- One brand appears once per prompt. No alias may collide with another entry or with a trap after normalisation (lowercase, strip accents, `&` to `and`, drop non-alphanumerics).
- A trap must never be a valid answer for the same prompt.
- Questions must have a clear yes or no test. Say "past or present" when defunct brands count.

## Tier rubric (starting tiers, before live data takes over at 40 answers)

| Tier | Name | Pts | Meaning |
|---|---|---|---|
| 0 | Mass Market | 10 | The first 2 to 4 names most people say |
| 1 | Shelf Regular | 25 | Very well known |
| 2 | Niche | 45 | Known to people who follow the category |
| 3 | Premium | 65 | Real but often forgotten or not linked to this owner |
| 4 | Limited Edition | 85 | Deep cuts, regional brands, recent acquisitions |
| 5 | One in a Brandillion | 100 | Very obscure but valid |

Judge by an Indian B-school student with 25 seconds. Aim for a pyramid: few in tier 0, most in tiers 3 to 5.

## Research rules

- Official sources first: company brand pages, annual reports, investor decks, DRHPs. Then recent news (2024 onwards) for acquisitions, sales, demergers and renames.
- Ownership is as of today unless the prompt says "past or present".
- When a brand changes owner, list it under the new owner and add a trap under the old one.
- Never guess. If you can't confirm a brand, leave it out and log it in `REPORT.md`.
- Log sources per prompt in `REPORT.md`.

## Code rules

- Keep it small. Prefer the simplest change that works. Don't add dependencies, frameworks or a build step.
- Don't change scoring, tier thresholds, `MIN_LIVE`, API behaviour or design unless asked. Suggest changes in `REPORT.md` instead.
- The API must keep working without Redis (it returns `{ live: false }`).
- Never commit secrets. Redis credentials live only in Vercel env vars (`KV_REST_API_URL`, `KV_REST_API_TOKEN`).

## Player-facing copy

Short and friendly. No em dashes. No semicolons. Traps teach one fact in one line ("That's PepsiCo." / "Old name. It's Blinkit now.").

## Before you say you're done

1. `node scripts/validate.js` passes.
2. Serve locally, play one full game in a headless browser, and confirm no console errors.
3. `REPORT.md` is updated.
4. Commit with a message naming the prompts changed.

## Workflow

- For big jobs, plan first and work one prompt at a time. Commit after each prompt.
- Use `/clear` between unrelated tasks to keep context fresh.
