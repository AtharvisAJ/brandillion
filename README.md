# One in a Brandillion

Teaser game for **Brandholics** by Brainvista, GIM. Players get 7 random prompts (from 72), 25 seconds each, and score more for rarer correct brands.

## What's inside

| File | What it does |
|---|---|
| `index.html` | The game (no build step) |
| `prompts.json` | 72 prompts, ~6,600 brands, each with a starting rarity tier (0 = obvious, 5 = One in a Brandillion), plus "trap" answers with one-line comebacks |
| `api/answer.js` | Serverless function that counts every valid answer so rarity comes from real players |
| `api/track.js` | Records anonymous game events (started, finished, score, how each round ended) for the stats page |
| `api/stats.js` + `stats.html` | Private stats page at `/stats`, behind a password |
| `vercel.json` | Clean URLs and caching |
| `scripts/validate.js` | Data checks. Run `node scripts/validate.js` before committing changes to `prompts.json` |

## Deploy to Vercel (about 5 minutes)

1. Push this folder to a new GitHub repo, or run `npx vercel` inside it.
2. In Vercel, **Add New → Project → Import** the repo. Framework preset: **Other**. No build command.
3. **Turn on live rarity (recommended):** in the project, go to **Storage → Create Database → Upstash for Redis** (free tier) and connect it to the project. Vercel adds the `KV_REST_API_URL` and `KV_REST_API_TOKEN` variables automatically. Redeploy once.
4. **Page views (optional):** in the project, open **Analytics** and click **Enable**. The script tags are already in `index.html`, so no package is needed. Redeploy once.
5. **Stats page (optional, needs step 3):** in **Settings → Environment Variables**, add `STATS_KEY` with a password of your choice. Redeploy, then open `/stats` and enter it. Without `STATS_KEY` the page stays off.
6. Share the link.

Without step 3 the game still works: it uses the curated tiers in `prompts.json`.

## How live rarity works

- Every valid answer is counted per prompt in Redis.
- Once a prompt has **40+ answers**, its tiers come from the share of players who gave that answer:

| Share of players | Tier | Points |
|---|---|---|
| 20% or more | Mass Market | 10 |
| 10 to 20% | Shelf Regular | 25 |
| 5 to 10% | Niche | 45 |
| 2 to 5% | Premium | 65 |
| 0.5 to 2% | Limited Edition | 85 |
| under 0.5% | One in a Brandillion | 100 |

- Players see lines like "3% of 412 players said this."
- Change the threshold with `MIN_LIVE` in `index.html`.

## Editing

- **Event details:** edit the `EVENT` block at the top of the script in `index.html` (date, venue, registration link).
- **Brands:** edit `prompts.json`. Format is `"Display Name|alias|alias"`. Aliases are matched ignoring case, spaces, accents and punctuation, and small typos are forgiven.
- **Traps:** wrong answers people commonly give, with a one-line reply, in each prompt's `traps`.

## Resetting the counts

In the Upstash console, delete the keys `bh:totals` and `bh:counts:*` to reset live rarity.

To reset the stats page, delete `bh:stats`, `bh:day:*`, `bh:scores`, `bh:kinds:*`, `bh:off:*` and `bh:trap:*`.

## Stats page

`/stats` shows games started and finished, average score, a score spread, games per day (IST), share and registration-link taps, and for each prompt: valid, trap, off-list, skip and time-up counts, top answers, traps hit and off-list answers. Off-list answers are what players typed that is not on our shelf, so real brands there are candidates for `prompts.json`.

Nothing personal is stored: no names, IPs or device data. Typed text is kept only for trap and off-list answers, lowercased and cut to 40 characters.
