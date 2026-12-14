# REPORT: prompts.json expansion

Date: 7 Dec 2026. Scope: expand the 16 existing prompts, add new prompts, add `scripts/validate.js`. No changes to `index.html`, `api/answer.js`, scoring, tiers, `MIN_LIVE` or design.

## Summary

- **16 → 33 prompts, 699 → 2,231 brands.** Every prompt has at least 29 valid answers and 5 or more traps.
- **17 new prompts:** dabur, marico, godrej, emami, mondelez, airline, bank, cars, phones, unicorn, founder, biscuit, icecream, softdrink, tyres, watch, paint.
- **No existing display name or prompt id was renamed or removed.** The validator enforces this against git HEAD. Some aliases were added to existing entries. A few existing entries were moved between tiers to get a better pyramid (hul: Kissan, Pears, Vim to tier 2. pepsico: Diet Pepsi, Pepsi Black, Nimbooz, Cheetos to tier 3). Moving a tier changes only the starting rarity, not the Redis key.
- `node scripts/validate.js` passes: 0 errors, 0 warnings.
- I played one full game in a real browser (the built-in browser pane, against `python -m http.server`): a correct rare answer, a typo, a trap, an off-list answer, and the results screen all behaved correctly. The only console errors were the expected `POST /api/answer` failures. Python's static server answers 501, not 404, so the game falls back to curated tiers. There were no JavaScript errors.
- This folder was not a git repo. I ran `git init`, committed the original files first, then committed once per prompt.

## Round 2: sin goods, defunct brands, spelling, 3x brands

Request: add defunct brands (like Air Deccan), fix spellings so typed answers match, roughly triple the brand count, add cigarette brands and all sin goods.

- **33 → 72 prompts, 2,231 → 6,623 brands (+197%).** `node scripts/validate.js`: 0 errors, 0 warnings.
- **39 new prompts.** Sin goods: tobacco, whisky, beer, spirits, wine. Defunct: defunct. Open categories: electronics, telecom, tvchannel, newspaper, apparel, snacks, chocolate, teacoffee, footwear, restaurant, retail, pharma, hotel, jewellery, insurance, carmodel, bikemodel, packagedfood, dairy, beauty, personalcare, homecare, juice, app, vehicles, cement, sports, courier, stationery, luggage, toys, eyewear, furniture.
- **Existing prompts expanded:** airline, softdrink, cars, phones, bikes, biscuit, icecream, renamed. tvchannel also got the closed channels from defunct (Animax, Disney XD, 9XO, Zee Trendz, ETC Bollywood, Sahara Samay) after a test game showed "animax" missing.
- **Removed before deploy:** "Pretzels" (a food, not a brand) and "Diamond Rings" (unconfirmed) from snacks. Both were added in this round and never pushed, so no Redis key uses them. The validator flagged the removal against HEAD, as designed, and passes again after the commit.
- **Spelling and word order.** Added aliases for common misspellings and swaps. Air Deccan now takes "deccan air", "air decan" and "simplifly deccan". Others: thumbs up, miranda, limka, maruthi, hundai, volkswagon, lambo, xiomi, one plus, royal enfeild, crackjack, johnny walker, smirnof, moet. "Air X" airlines also accept "X Air". The game already forgives 1 typo at 5 to 9 letters and 2 at 10 or more, so these aliases cover bigger misspellings and word-order swaps.
- **No display name or prompt id was renamed or removed** (the validator checks against git HEAD). Tier moves only change starting rarity.
- **Tiers.** Lists were written most-famous first. For flat lists, a script kept the top 30% in tier 2 and spread the rest to tiers 3, 4 and 5 (30, 25 and 15%). Any prompt where tiers 3 to 5 held under half had its tier 2 tail moved to tier 3. These are starting guesses. Live data takes over at 40 answers.
- Commits: one per prompt ("Add prompt: id" or "Expand prompt: id"), plus one rebalance commit.

### Defunct prompt decisions

Question: "Name a brand that has shut down or is no longer sold in India".
- Valid: closed companies (Kingfisher Airlines, Jet Airways, Satyam, Lehman Brothers), dropped products and models (Nano, Maruti 800, RX100, Santro, Polo), merged banks (Vijaya, Dena, SBI associates), old names (Twitter, Grofers, Fair & Lovely, Star News), apps banned in India (TikTok, UC Browser, ShareIt, Club Factory), brands that left India (Ford, Chevrolet, Fiat, Datsun, Uber Eats, eBay India), and closed TV channels, magazines, stores and cinemas.
- Traps for brands that came back: Campa, Jawa, Yezdi, BSA, Chetak, Luna, Tata Sierra, Kelvinator, Shein, BPL, Nokia, Maggi. Also traps for brands people may think are gone: Air India, Doordarshan, Kodak, Amul, Bisleri.

### Sin goods

- tobacco covers cigarettes, cigars, bidis, gutkha, pan masala and shisha. whisky, beer, spirits (rum, vodka, gin, brandy, tequila, liqueur, feni) and wine cover brands sold in India, mostly "past or present".
- Company names (ITC, Godfrey Phillips, VST) are traps that ask for the brand.

### Brands left out (not sure enough)

- Liquor: Kumari, Fizzy Rose, Riviera, Seven Peaks, Five Star beer, Zingaro, Bonnie Scot, North Pole.
- Defunct: Weston, LML, Food Bazaar, Easyday, Jumpin, Cadbury Picnic, Debonair, Hotstar (status unclear, or revived).
- Electronics: HMV, Leonard. TV: Nimbus Sport, Lashkara.
- Not clearly sold in India now: Feastables, Godiva, Rolo, Ghirardelli, Trident, Chiclets, Bubbaloo, Danone, Max Factor, Bourjois.
- App prompt: BGMI (Korean, not Indian).
- About 600 more draft lines across apparel, snacks, chocolate, tea, footwear, retail, hotel, jewellery and others were marked unsure and dropped rather than guessed.

### Known gaps (round 2)

- **Sources.** Round 1 checked sources per prompt (see Sources below). Round 2 was built from general knowledge, and each brand was not checked against a source. I kept only names I was confident of. Worth a spot check before the event: tier guesses in the new prompts, and "still sold" status for brands near the line (Ford, Chevrolet, Honda Jazz, Mitsubishi).
- **Few traps** in some new prompts: luggage and furniture have none. personalcare and homecare have one each.
- **Overlap.** Some brands are valid in several prompts (Nike in apparel, footwear and sports). That is fine, since each prompt counts on its own.
- Tiers in carmodel, bikemodel, app, restaurant and pharma come from the spread script, not a hand pass.

### Round 2 counts (changed prompts only)

| Prompt | Before | After (t0/t1/t2/t3/t4/t5) | After total | Traps |
|---|---|---|---|---|
| bikes | 80 | 4 / 6 / 9 / 15 / 27 / 20 | 81 | 12 |
| renamed | 103 | 2 / 4 / 23 / 46 / 39 / 9 | 123 | 58 |
| airline | 41 | 3 / 5 / 5 / 10 / 10 / 14 | 47 | 10 |
| cars | 52 | 4 / 12 / 10 / 14 / 11 / 7 | 58 | 13 |
| phones | 59 | 5 / 9 / 15 / 12 / 17 / 14 | 72 | 7 |
| biscuit | 48 | 4 / 13 / 7 / 17 / 7 / 2 | 50 | 7 |
| icecream | 43 | 3 / 8 / 8 / 18 / 3 / 4 | 44 | 5 |
| tobacco | new | 4 / 10 / 15 / 22 / 6 / 2 | 59 | 9 |
| whisky | new | 5 / 19 / 18 / 28 / 26 / 5 | 101 | 9 |
| beer | new | 3 / 8 / 10 / 19 / 8 / 0 | 48 | 6 |
| spirits | new | 4 / 14 / 24 / 29 / 18 / 1 | 90 | 7 |
| wine | new | 2 / 6 / 11 / 17 / 13 / 0 | 49 | 5 |
| defunct | new | 4 / 24 / 78 / 123 / 132 / 27 | 388 | 17 |
| electronics | new | 3 / 13 / 34 / 43 / 28 / 6 | 127 | 5 |
| telecom | new | 4 / 7 / 10 / 15 / 15 / 2 | 53 | 4 |
| tvchannel | new | 5 / 24 / 41 / 58 / 18 / 17 | 163 | 7 |
| newspaper | new | 4 / 21 / 50 / 51 / 42 / 0 | 168 | 7 |
| apparel | new | 3 / 21 / 59 / 94 / 45 / 11 | 233 | 4 |
| snacks | new | 3 / 9 / 15 / 19 / 7 / 1 | 54 | 2 |
| chocolate | new | 3 / 19 / 21 / 32 / 4 / 7 | 86 | 6 |
| teacoffee | new | 3 / 13 / 29 / 26 / 17 / 3 | 91 | 5 |
| footwear | new | 3 / 18 / 27 / 47 / 2 / 0 | 97 | 2 |
| restaurant | new | 3 / 18 / 41 / 41 / 34 / 21 | 158 | 4 |
| retail | new | 3 / 21 / 47 / 61 / 11 / 0 | 143 | 4 |
| pharma | new | 3 / 17 / 29 / 29 / 24 / 15 | 117 | 5 |
| hotel | new | 3 / 21 / 25 / 25 / 21 / 11 | 106 | 4 |
| jewellery | new | 3 / 13 / 21 / 21 / 18 / 10 | 86 | 3 |
| insurance | new | 3 / 17 / 10 / 15 / 10 / 5 | 60 | 4 |
| carmodel | new | 3 / 17 / 77 / 77 / 64 / 38 | 276 | 6 |
| bikemodel | new | 3 / 17 / 54 / 54 / 45 / 27 | 200 | 6 |
| packagedfood | new | 3 / 17 / 31 / 31 / 26 / 14 | 122 | 2 |
| dairy | new | 3 / 17 / 12 / 16 / 12 / 6 | 66 | 2 |
| beauty | new | 3 / 22 / 33 / 33 / 27 / 16 | 134 | 2 |
| personalcare | new | 3 / 20 / 23 / 23 / 20 / 12 | 101 | 1 |
| homecare | new | 3 / 18 / 5 / 14 / 9 / 5 | 54 | 1 |
| juice | new | 3 / 16 / 8 / 14 / 10 / 5 | 56 | 5 |
| app | new | 4 / 42 / 52 / 52 / 43 / 25 | 218 | 7 |
| vehicles | new | 3 / 12 / 19 / 19 / 16 / 10 | 79 | 3 |
| cement | new | 3 / 24 / 25 / 25 / 21 / 11 | 109 | 2 |
| sports | new | 3 / 18 / 23 / 23 / 19 / 10 | 96 | 2 |
| courier | new | 3 / 13 / 12 / 11 / 11 / 6 | 56 | 3 |
| stationery | new | 3 / 14 / 16 / 16 / 14 / 8 | 71 | 2 |
| luggage | new | 3 / 14 / 6 / 12 / 7 / 6 | 48 | 0 |
| toys | new | 3 / 14 / 16 / 16 / 13 / 7 | 69 | 2 |
| eyewear | new | 3 / 12 / 7 / 11 / 8 / 4 | 45 | 2 |
| furniture | new | 3 / 13 / 15 / 15 / 13 / 7 | 66 | 0 |

## Brand counts per prompt and tier (round 1)

| Prompt | Before (t0/t1/t2/t3/t4/t5) | Before total | After (t0/t1/t2/t3/t4/t5) | After total | Traps |
|---|---|---|---|---|---|
| hul | 4 / 14 / 8 / 10 / 11 / 4 | 51 | 4 / 11 / 12 / 12 / 13 / 4 | 56 | 23 |
| pre47 | 3 / 5 / 9 / 10 / 10 / 3 | 40 | 3 / 7 / 18 / 42 / 57 / 34 | 161 | 22 |
| animal | 3 / 6 / 7 / 9 / 9 / 3 | 37 | 3 / 9 / 12 / 19 / 19 / 11 | 73 | 10 |
| tata | 5 / 10 / 12 / 17 / 16 / 9 | 69 | 5 / 10 / 20 / 33 / 30 / 26 | 124 | 9 |
| coke | 4 / 3 / 4 / 3 / 6 / 4 | 24 | 4 / 3 / 5 / 5 / 7 / 6 | 30 | 17 |
| luxury | 4 / 6 / 9 / 15 / 22 / 9 | 65 | 4 / 6 / 11 / 32 / 58 / 52 | 163 | 14 |
| lvmh | 2 / 4 / 7 / 10 / 18 / 38 | 79 | 2 / 4 / 7 / 10 / 19 / 41 | 83 | 15 |
| reliance | 3 / 7 / 7 / 12 / 14 / 8 | 51 | 3 / 7 / 8 / 18 / 25 / 14 | 75 | 8 |
| bikes | 4 / 6 / 9 / 12 / 18 / 13 | 62 | 4 / 6 / 9 / 15 / 26 / 20 | 80 | 12 |
| spices | 2 / 4 / 6 / 8 / 6 / 3 | 29 | 2 / 4 / 9 / 16 / 16 / 4 | 51 | 6 |
| paste | 1 / 4 / 5 / 4 / 7 / 3 | 24 | 1 / 4 / 5 / 6 / 9 / 4 | 29 | 5 |
| renamed | 2 / 4 / 8 / 10 / 6 / 3 | 33 | 2 / 4 / 23 / 41 / 30 / 3 | 103 | 38 |
| itc | 3 / 6 / 7 / 10 / 15 / 4 | 45 | 3 / 6 / 11 / 15 / 22 / 4 | 61 | 12 |
| nestle | 3 / 6 / 8 / 8 / 5 / 5 | 35 | 3 / 6 / 9 / 11 / 9 / 6 | 44 | 11 |
| pepsico | 4 / 7 / 7 / 5 / 2 / 2 | 27 | 4 / 7 / 3 / 10 / 3 / 2 | 29 | 15 |
| pidilite | 1 / 4 / 4 / 7 / 9 / 3 | 28 | 1 / 4 / 4 / 7 / 10 / 3 | 29 | 9 |
| dabur | new | 0 | 4 / 8 / 7 / 12 / 5 / 3 | 39 | 11 |
| marico | new | 0 | 2 / 4 / 6 / 7 / 6 / 6 | 31 | 11 |
| godrej | new | 0 | 3 / 4 / 5 / 5 / 5 / 8 | 30 | 13 |
| emami | new | 0 | 3 / 5 / 4 / 5 / 7 / 6 | 30 | 12 |
| mondelez | new | 0 | 4 / 5 / 5 / 8 / 6 / 2 | 30 | 13 |
| airline | new | 0 | 3 / 5 / 5 / 10 / 10 / 8 | 41 | 10 |
| bank | new | 0 | 3 / 6 / 15 / 28 / 21 / 49 | 122 | 9 |
| cars | new | 0 | 4 / 12 / 10 / 14 / 8 / 4 | 52 | 13 |
| phones | new | 0 | 5 / 9 / 15 / 11 / 13 / 6 | 59 | 7 |
| unicorn | new | 0 | 5 / 13 / 14 / 17 / 32 / 44 | 125 | 7 |
| founder | new | 0 | 5 / 16 / 24 / 61 / 49 / 11 | 166 | 17 |
| biscuit | new | 0 | 4 / 13 / 7 / 17 / 6 / 1 | 48 | 7 |
| icecream | new | 0 | 3 / 8 / 8 / 18 / 3 / 3 | 43 | 5 |
| softdrink | new | 0 | 4 / 6 / 6 / 11 / 11 / 6 | 44 | 10 |
| tyres | new | 0 | 3 / 7 / 4 / 9 / 6 / 6 | 35 | 6 |
| watch | new | 0 | 4 / 12 / 16 / 47 / 20 / 8 | 107 | 5 |
| paint | new | 0 | 3 / 5 / 4 / 11 / 11 / 4 | 38 | 5 |
| **Total** | | 699 | | 2231 | |

## scripts/validate.js

Pulls `norm`, `lev` and `judge` straight out of `index.html`, so the checks always match the live game. It checks:
1. Shape: id, q, six tier arrays, traps object. No duplicate ids.
2. Duplicate display names and colliding aliases within a prompt, after normalisation.
3. Traps: a trap that **exactly** equals a valid alias is an error. A trap within typo range is printed as a `note`, not an error. This differs from the brief on purpose. `judge` checks traps by exact match *before* fuzzy matching. So a near trap like `gucci` next to valid `Pucci` (LVMH) is what stops "Gucci" being fuzzy-accepted as Pucci. Failing on it would force us to delete the trap and make the game worse.
4. Tier counts per prompt. Warns if tier 0 has more than 6 entries or tiers 3 to 5 hold less than half.
5. Runs `judge` on 20 random aliases per prompt and checks each resolves to its display name.
6. Calls the real `api/answer.js` handler for every display name. Redis env vars are deleted first, so nothing is written. It expects `{ live: false }` for valid keys and a 400 for an unknown key.
7. Extra safety: fails if any display name or prompt id in git HEAD was renamed or removed.

## Ownership changes found and how they were handled

| Change | Handling |
|---|---|
| HUL ice cream demerged into Kwality Wall's (India) Ltd, effective 1 Dec 2025, listed Feb 2026 (Kwality Wall's, Magnum, Cornetto, Feast) | HUL traps for each. Kept as valid answers in `icecream` |
| HUL sold Pureit (2024) and Annapurna and Captain Cook (2020). Exited Nutritionalab / Wellbeing Nutrition (2026). Took full ownership of OZiva (2026). Bought Minimalist (2025) | Traps for sold brands. OZiva and Minimalist stay valid |
| ITC Hotels demerged from ITC (Jan 2025). ITC keeps about 40% | Existing "ITC Hotels" kept (can't remove). No other hotel brands added under ITC |
| ITC took full ownership of Yoga Bar (Sept 2026), 24 Mantra (2025) and Mother Sparsh | Valid under ITC |
| Reliance Consumer bought Velvette, SIL, Udhaiyam (Dec 2025), Manna (Southern Health Foods) and Naturedge. Global rights to Brylcreem, Toni & Guy, Badedas, plus Matey (Jan 2026). Kelvinator brand (2025) | Added under reliance |
| Emami renamed Fair and Handsome to Smart and Handsome (Jan 2025). Bought IncNut (Vedix, SkinKraft, 2026) and Axiom Ayurveda (AloFrut, 2026) | New name valid. Old name trapped in emami and renamed |
| Godrej Consumer bought Park Avenue and KamaSutra from Raymond (2024) and Muuchstac (Nov 2025) | Valid under godrej. Raymond trap explains it |
| Marico: Plix stake to majority (2025), Cosmix 60% (2026), Skinetiq/Candid (Vietnam) agreed | Plix and Cosmix valid. Candid left out (deal status unclear) |
| Dabur merged Sesa Care (NCLT approved Sept 2026) | Sesa valid under dabur |
| Tata Consumer raised its Capital Foods stake to 80% (Sept 2026) | Ching's Secret and Smith & Jones stay under tata |
| Vistara merged into Air India (Nov 2024). AirAsia India / AIX Connect merged into Air India Express (2024) | Tata traps. Both kept as past airlines in airline |
| LVMH sold Off-White (2024) | LVMH trap |
| Adani Wilmar renamed AWL Agri Business (2025) | Valid in renamed, old name trapped |
| Akzo Nobel India being acquired by JSW (2025) | Dulux kept as a paint brand with an "akzo nobel" alias |
| VinFast entered India (Sept 2025). Tesla started sales (2025) | Valid in cars |

## Brands left out and why

- **Shankh Air, Al Hind Air, FlyExpress:** approved, but I found no confirmed first commercial flight. Shankh Air and Al Hind Air are traps with a "not flying yet" reply. Add them once they fly.
- **BBLUNT (Godrej):** couldn't confirm it is still a GCPL brand after reports of changes to the salon business.
- **Marc Jacobs (LVMH):** reports in 2025 of a possible sale. Not confirmed, so not added and not trapped.
- **Rockstar Energy (PepsiCo India):** couldn't confirm an Indian launch.
- **Candid (Marico, Vietnam):** deal agreed in 2026. Completion not confirmed.
- **Rani Float (Coca-Cola India):** couldn't confirm.
- **ITC's Silk Cut and Berkeley cigarettes:** couldn't confirm they are current ITC brands in India.
- **Various regional spice and ice cream brands** (Hathi Masala, Gits, Get-A-Way, London Dairy, Mövenpick in India): couldn't confirm the brand or that it is sold in India.
- **Dawn, Kalinga Airlines (pre47):** Dawn is now Pakistani. I couldn't confirm Kalinga Airlines' founding month in 1947.
- **Lijjat** is *not* in pre47 (founded 1959). It is in spices (Lijjat sells masalas) and animal (rabbit logo).

## Known gaps

- **paste (29) and spices (51)** are below the 80 to 200 target for open prompts. Toothpaste really is a short list in India, and most of what is left is pharmacy or import labels I couldn't confirm. Spices could grow with state-by-state research (Odisha, Assam, the North East and Rajasthan especially).
- **pepsico (29)** is close to PepsiCo India's real portfolio.
- Company prompts are capped by real portfolios: marico 31, godrej 30, emami 30, mondelez 30.
- Most research here used web search plus my own knowledge, not crawls of company brand pages. Firecrawl and Playwright MCPs were not connected in this session. A Firecrawl pass over each company's official "our brands" page would be the best next check, especially for international sub-brands (Godrej Africa and Indonesia, Marico South Africa, Dabur International).

## Question decisions (yes or no tests)

- `emami` asks for the **Emami group**, so Emami Agrotech brands (Healthy & Tasty, Himani Best Choice) and Frank Ross count.
- `softdrink` is **fizzy only**: carbonated soft drinks, sodas and fizzy energy drinks. Frooti, Maaza and juices are traps.
- `cars` and `bikes` want **brands**. Famous models (Ambassador, Swift, Splendor, Activa and others) are traps that name the brand to use instead.
- `unicorn` counts any Indian-founded startup that hit a $1B private valuation at any point, including ones that later listed, fell or were acquired.
- `founder` needs the brand to carry a founder's name, or a direct translation or contraction of it (Bridgestone, Dabur, TVS). Brands named after relatives, places or other people are traps (Mercedes, Nirma, Wendy's, Tesla, Nokia).
- `reliance` keeps its "owned or sold" wording. I added owned brands and exclusive India franchises Reliance runs (7-Eleven, Pret A Manger, Shein India, Superdry's South Asia IP). Not every multi-brand label Reliance Brands retails is included.

## Sources

- HUL: [hul.co.in OZiva press release 2026](https://www.hul.co.in/news/press-releases/2026/hul-invests-rs-824-crores-to-acquire-remaining-49-stake-in-zywie-ventures-oziva-divests-198-holding-in-nutritionalab/), [Minimalist 2025](https://hul.co.in/news/press-releases/2025/hul-to-acquire-premium-beauty-brand-minimalist), [ice cream demerger board approval](https://www.hul.co.in/news/press-releases/2025/hul-board-approves-demerger-of-ice-cream-business/), [Kwality Wall's listing](https://www.exchange4media.com/announcements-news/kwality-walls-india-lists-on-bse-and-nse-after-ice-cream-business-demerger-from-hul-152054.html)
- ITC: [Sresta / 24 Mantra](https://india.entrepreneur.com/news-and-trends/itc-strengthens-fmcg-portfolio-with-100-acquisition-of/490237), [Yoga Bar completion](https://theprint.in/economy/itc-completes-100pc-acquisition-in-sproutlife-foods-for-rs-645-crore/3056184/), [Mother Sparsh](https://indiantelevision.com/mam/itc-to-acquire-mother-sparsh-expands-natural-baby-care-portfolio/)
- Reliance: [SIL](https://theprint.in/economy/reliance-consumer-products-limited-acquires-sil-brand-to-revitalise-and-grow-iconic-indian-heritage-brands/2457529), [Velvette](https://theprint.in/economy/reliance-consumer-products-acquires-velvette-strengthens-its-fmcg-portfolio/2495506), [Brylcreem, Toni & Guy, Badedas](https://www.businesstoday.in/latest/corporate/story/reliance-consumer-buys-global-rights-of-toni-guy-matey-brylcreem-badedas-511341-2026-01-17), [Udhaiyam](https://www.businesstoday.in/latest/corporate/story/reliance-acquires-majority-stake-in-tamil-nadus-heritage-brand-udhaiyams-agro-507337-2025-12-18), [Manna](https://www.freepressjournal.in/amp/business/reliance-consumer-products-acquires-southern-health-foods-to-strengthen-millet-based-foods-portfolio)
- Godrej: [Muuchstac completion](https://www.freepressjournal.in/business/fmcg-major-godrej-consumer-products-completes-acquisition-of-mens-grooming-brand-muuchstac-in-450-crore-deal), [GCPL annual report 2024-25](https://godrejcp.com/annual-report/2024-25/our-company/about-gcpl)
- Emami: [Smart and Handsome rename](https://www.exchange4media.com/marketing-news/emami-rebrands-fair-and-handsome-to-smart-and-handsome-kartik-aaryan-brand-ambassador-139977.html), [IncNut / Vedix](https://inc42.com/buzz/emami-to-acquire-60-stake-in-vedix-skinkraft-parent/), [Axiom Ayurveda](https://www.business-standard.com/companies/news/emami-acquire-100-per-cent-stake-axiom-ayurveda-126040201081_1.html), [The Man Company](https://india.entrepreneur.com/en-in/news-and-trends/emami-completes-100-acquisition-of-the-man-company/479236)
- Marico: [Cosmix](https://india.entrepreneur.com/news-and-trends/marico-to-acquire-60-stake-in-nutrition-brand-cosmix-for/502481), [Plix](https://inc42.com/buzz/marico-acquires-additional-stake-in-plix-for-%e2%82%b91012-cr-to-complete-buyout-by-july-2027/), [deal history](https://openthemagazine.com/branding-marketing-and-advertising/inside-maricos-deal-trail-from-beardo-to-cosmix)
- Dabur: [Sesa Care merger](https://www.outlookbusiness.com/corporate/dabur-gets-nclt-approval-for-sesa-care-merger), [RAS Beauty stake](https://www.exchange4media.com/announcements-news/dabur-acquires-minority-stake-in-ras-beauty-for-rs-60-cr-152492.html)
- Tata Consumer: [Capital Foods stake to 80%, NSE filing](https://nsearchives.nseindia.com/corporate/Sukhvinder_01092026145309_SE_Intimation_CFPL_sd.pdf)
- Nestlé India: [Purina Petcare India](https://bsppd.business-standard.com/article/companies/nestle-india-to-acquire-pet-foods-business-of-purina-petcare-for-rs-124-cr-122072800565_1.html)
- PepsiCo India: [Red Rock Deli](https://www.angelone.in/news/market-updates/pepsico-india-launches-red-rock-deli-a-gourmet-chips-brand-in-india), [pepsicoindia.co.in press releases](https://www.pepsicoindia.co.in/our-stories/press-release/pepsico-drives-snacking-innovation-with-the-launch-of-lay-s-mini-stix)
- Pidilite: [C-Techos](https://www.marketscreener.com/news/pidilite-industries-limited-agreed-to-acquire-remaining-40-stake-in-pidilite-c-techos-walling-limit-ce7d5cdbde80fe23) (no new consumer brands found for 2025-26)
- Airlines: [Shankh Air status](https://www.outlookbusiness.com/corporate/shankh-air-to-begin-operations-soon-check-key-routes-and-launch-plans), [Al Hind Air and FlyExpress NOCs](https://www.outlookbusiness.com/corporate/india-approves-al-hind-air-flyexpress-shankh-air-to-challenge-aviation-duopoly)
- Unicorns: [Inc42 2025 list](https://inc42.com/buzz/six-indian-startups-that-became-unicorns-in-2025), [Entrepreneur / Hurun 2025](https://india.entrepreneur.com/news-and-trends/india-adds-11-new-unicorns-in-2025-aitech-becomes-fastest/497057), [YourStory 2026 year ender](https://yourstory.com/hindi/year-ender-2026-indian-startups-unicorns-juspay-sarvam-ai-skyroot-aerospace), [Skyroot and KreditBee](https://newskarnataka.com/technology/skyroot-and-kreditbee-join-indias-unicorn-club/08052026/)
- Cars: [VinFast India launch](https://www.autocarpro.in/news/vinfast-kicks-off-india-journey-with-vf6-and-vf7-prices-start-at-%e2%82%b91649-lakh-128469?amp=1), [Tesla and VinFast entry](https://www.business-standard.com/industry/auto/global-ev-majors-tesla-vinfast-kia-set-for-india-face-off-on-tuesday-125071300390_1.html)
- Everything else (pre-1947 founding years, logos, luxury houses, banks, watches, tyres, paints, renames, founders) comes from general knowledge, cross-checked where the facts are well known. These are the best candidates for a Firecrawl verification pass.

## Suggestions for the game (not implemented)

1. **Model names as soft answers.** Players often type a model (Splendor, Swift, Activa). These are traps now and score 0. A "close, but name the brand" retry that does not use up the turn would feel fairer.
2. **Show the owner on traps for company prompts**, for example "That's PepsiCo. +0". Most traps already do this in the copy.
3. **Weight prompt selection** so the 17 new open prompts and the 16 originals mix evenly, or tag prompts by type (company / open / history) and draw a balanced 7.
4. **Log "Not on our shelf" answers** (in Redis, separately from valid counts) so the quiz team can review misses and add brands. Right now misses are invisible.
5. `README.md` still says "16 prompts, ~700 brands". Update to 33 and ~2,200.
6. Local `python -m http.server` returns 501 for the API POST, not 404 as `CLAUDE.md` says. Harmless, but worth correcting in the docs.

## Stats page (added 14 Dec 2026)

- New `api/track.js` records anonymous game events in the same Upstash Redis: games started and finished, score, shares, registration-link taps, and per prompt how each round ended (valid, trap, off-list, skip, time up). Typed text is stored only for trap and off-list answers, lowercased and cut to 40 characters. Nothing personal is stored.
- New `api/stats.js` and `stats.html` serve a private page at `/stats`. It needs a `STATS_KEY` env var in Vercel and is off without one. The password is checked on the server, and the page is marked noindex.
- The game calls `/api/track` fire-and-forget, so a slow or missing API never blocks play. Scoring, tiers, `MIN_LIVE` and `api/answer.js` are unchanged.
- `scripts/validate.js` now also checks that `api/track.js` accepts every prompt id without Redis and rejects bad events.
- Tested locally with an in-memory fake of Upstash's REST pipeline: two full games in the browser, the wrong-password path, and the "no STATS_KEY" and "no Redis" paths.
- Known limit: `/api/track` has no rate limit, so someone could inflate counts or fill the off-list lists with junk. Text is capped at 40 characters, so the storage risk is small. If it happens, reset the stats keys (see README).
