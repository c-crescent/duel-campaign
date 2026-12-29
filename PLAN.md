# YGO campaign: master plan

Read this first in any chat that works on the game. Update the Status table when a workstream changes.
Last updated: 29 December 2026.

## The game
Single-player, in the browser, free and open source. No online play.
Loop: pick a starter deck -> duel CPU opponents -> earn DP -> open packs -> improve the deck -> face stronger opponents -> complete the collection.

## MVP 0.1 (released 29 December 2026)
The owner marked it as released. CHANGELOG.md lists what it contains; the next target is 0.2.
Scope decided by the owner on 29 December 2026: a few playable decks (the old Yugi and Kaiba starter decks) and a working CPU player.

- In: choose a deck, choose which deck the CPU plays, duel, see the result.
- After 0.1: opponent ladder, DP, shop, packs, collection, deck editor and saved progress. Their rules already work in campaign.js; they have no screens. Nothing in 0.1 depends on them.
- Measured: with both sides played by the CPU, Yugi beats Kaiba 222 to 178 over 400 duels, so the match is close to even.

## Decided by the owner
- Single-player only. Open source is fine. No plans to charge.
- Semi-adventure structure: starter decks, packs, CPU ladder, collection.
- Three eras, ending with 5D's at YF01 (Dark Highlander, 5D's manga vol. 1, North America, 5 July 2011).
- Every unique card released in the TCG before YF01 must be available in the game, not only booster cards (29 December 2026). card-pool.csv is the checklist.
- Tests cover our own code thoroughly and treat EDOPro's rules and card scripts as trusted. For the engine: every card loads, duels finish, and a few known card results (29 December 2026).

## Working assumptions (made by Claude; the owner can change any of them)
- "Three eras" means Duel Monsters, GX and 5D's. A card belongs to the era of its first booster, or of its first TCG product if it was never in a booster. GX starts at The Lost Millennium, 5D's at the 2008 starter deck.
- "Available" means the player can get it in the campaign and duel with it. A reprint or alternate artwork is not a separate card. Tokens don't count.
- The 15 World Championship prize cards count, including those that win a whole match. A duel here is a single game, so those effects need a house rule.
- GX and 5D's use MODE_MR1, the rules from 2008 to early 2011. One rules mode and one set of card versions then covers both eras.
- Dark Highlander is the final reward of the game.
- Opponents are original characters, not characters from the show.
- Ultimate and Gold Rares count as Ultra Rares, and Ghost Rares as Secret Rares. A pack from a set without the rarity it rolled gives the next one down.
- Deck limits in era 1: EDOPro's April 2005 Goat list, but cards forbidden there are allowed at 1 copy.
- Images are linked from YGOResources (small, blank text box), so the interface must show card text itself.

## Scope
| Era | Boosters | Booster cards | Other cards | Total | Engine rules |
|---|---|---|---|---|---|
| 1. Duel Monsters | 14: LOB MRD MRL PSV LON LOD PGD MFC DCR IOC AST SOD RDS FET | 1,415 | 205 | 1,620 | MODE_GOAT |
| 2. GX | 13: TLM CRV EEN SOI EOJ POTD CDIP STON FOTB TAEV GLAS PTDN LODT | 958 | 259 | 1,217 | MODE_MR1 |
| 3. 5D's | 12: TDGS CSOC CRMS RGBT ANPR SOVR ABPF TSHD DREV STBL STOR EXVC | 1,205 | 472 | 1,677 | MODE_MR1 |
| **All** | **39** | **3,578** | **936** | **4,514** | |

Dark Highlander itself is card 4,515, the final reward. The pool holds 136 Fusion, 29 Ritual and 142 Synchro Monsters, and nothing newer.

Where the 936 cards outside boosters come from, by first TCG product:

| Source | Era 1 | Era 2 | Era 3 | How the player gets them (proposed) |
|---|---|---|---|---|
| Starter and Structure Decks | 63 | 51 | 70 | Buy the deck |
| Duel Terminal and Hidden Arsenal | 0 | 0 | 278 | Hidden Arsenal packs |
| Tournament, Champion and Turbo Packs | 68 | 50 | 17 | Tournament packs, won from opponents |
| Duelist, Premium, Gold and other special packs | 22 | 110 | 48 | One special pack per era |
| Promos: games, magazines, films, manga, tins | 50 | 39 | 55 | First-win and milestone rewards |
| World Championship prize cards | 2 | 9 | 4 | Era finals |

How the list was made: every product on TCGplayer (through tcgcsv.com) released before 5 July 2011, matched by name to EDOPro's card database, with old names mapped to current ones. Yugipedia gave the YF01 date and the dates of the late promos. Every name on EDOPro's 2005 Goat list is in it.

Edges of the list:
- Meklord Emperor Wisel (Shonen Jump, August 2011 issue) is out. The issue's sale date is unknown and may fall just before YF01.
- Alector, Sovereign of Birds (Yu-Gi-Oh! R vol. 5) is in, although Yugipedia gives no date for it.
- `first_source` in card-pool.csv is approximate, because some TCGplayer dates are wrong. Check it before relying on it for one card.

## Road map
Each version is playable. Card counts are cumulative.

| Version | What the player gets | Cards | Done when |
|---|---|---|---|
| **0.1** Two decks | Yugi or Kaiba against the CPU | 87 | Released 29 December 2026 |
| **0.2** Solid duels | The other era 1 starter decks: Joey, Pegasus, Yugi Evolution, Kaiba Evolution | 195 | The engine and CPU problems below are fixed, and 2,000 random duels from the full pool all finish |
| **0.3** The campaign | Opponent ladder, DP, shop, packs, collection, deck editor, saved progress. LOB to PSV, 8 opponents | About 550 | A person goes from starter deck to beating The Curator, with progress saved |
| **0.4** Duel Monsters complete | The other 10 boosters and 205 other cards, about 12 more opponents | 1,620 | Every era 1 card can be obtained. The CPU uses Fusion and Ritual Monsters |
| **0.5** GX | 13 boosters, GX products, about 16 opponents | 2,837 | Every era 2 card can be obtained. The CPU plays archetype decks |
| **0.6** 5D's | 12 boosters, Hidden Arsenal, about 16 opponents | 4,514 | Every card in card-pool.csv can be obtained. The CPU uses Synchro Monsters |
| **1.0** Finished game | Dark Highlander as the final reward, balance across all eras, public release | 4,515 | A full playthrough on desktop and phone, with the grind target met |

What to build, in order:

**0.2**
1. Add a full-pool test: random decks from card-pool.csv, a time limit on each duel, and a list of cards whose effects never ran.
2. Fix the problems listed under "Full-pool test" below.
3. Add the four starter decks and choose the rules mode per duel.

**0.3**
1. Set the grind target and retune DP, prices and rewards in campaign.js first, because the shop and results screens show them.
2. Build the screens in this order: save and ladder, results and DP, shop and pack opening, collection, deck editor.
3. Measure the difficulty of each opponent against decks a player could own by then.

**0.4 to 0.6, the same steps for each era**
1. Extend build-data.mjs to read set lists for every product in the era, with a rules mode, limit list and card versions per era.
2. Add the boosters in release order, about four at a time, each batch with its opponents. Run the full-pool test after each batch.
3. Add the era's decks, special packs, rewards and prize cards.
4. Add a build check that every card of the era in card-pool.csv can be obtained. It fails with the names of the missing cards.
5. Teach the CPU the era's mechanics before balancing its opponents.

**1.0**
1. Balance the whole campaign with simulated playthroughs, then a real one.
2. Publish it.

### Full-pool test, 29 December 2026
4,250 random-deck duels between two CPU players, 3,500 under MODE_MR2 and 750 under MODE_MR1, using the modern script of each card. 4,176 finished. Effects of 2,081 different cards ran in the MODE_MR2 duels, about half of the cards that have effects, so the other half is still untested.

- **No broken card scripts in what ran.** The only script error was Red-Eyes Darkness Metal Dragon, because the test skipped the pre-errata folder, where its only script is. build-data.mjs already reads that folder.
- **CPU got stuck in battle (fixed):** it declared an attack, cancelled the cost and declared it again, because it finished a card choice before choosing anything. When a monster was forced to attack, it kept trying to end the phase instead.
- **Duels that never end (fixed, except below):** after 120 questions in one turn the CPU declines everything optional. A duel that reaches 200 turns, or 10,000 engine steps in one turn, ends as a draw. `LIMITS` in engine.js holds the numbers.
- **After those fixes:** 3,548 more duels under MODE_MR1 all finished, apart from the one below.
- **The engine itself can hang (contained):** in 1 of about 3,500 duels under MODE_MR1 the engine never returned from a battle where Great Dezard was on the field. The cause isn't known yet, and it hasn't happened with the 527 cards now in the game. The engine runs in a Web Worker, so the page keeps working: after 5 seconds of silence it offers to end the duel, and the duel record can still be saved.
- **Size:** all 4,514 cards make 8.5 MB of data, 1.4 MB compressed. Loading per era isn't needed.

## Status
| # | Workstream | State | Next step |
|---|---|---|---|
| A | Engine and rules | Working for 527 cards. Endless duels end as a draw, and any duel can be saved and replayed | 0.2: full-pool test, rules mode per duel |
| B | CPU player | Working; simple rules of thumb with a skill setting. Battle loops fixed | 0.4: Fusion and Ritual. 0.6: Synchro |
| C | Campaign logic | Working: saves, packs, unlocks, shop, deck checks | 0.3: grind target and economy (see Risks) |
| D | Content, era 1 | First 4 of 14 boosters, 2 starters, 8 opponents | 0.4: remaining 10 boosters and 205 other cards |
| E | Interface | 0.1 released: deck choice, duel and result | 0.3: the campaign screens |
| F | Content, eras 2 and 3 | Not started | 0.5 and 0.6 |

Order: follow the road map above. B and D can run beside E.

## Workstream briefs
Each can be a separate chat in this project. Start it with: "Read PLAN.md and README.md, then take workstream X."

**E. Interface** (ui.js, duel-ui.js, card-ui.js, index.html, style.css)
- Built: starter choice, duel, result. Still to build: opponent ladder, shop, pack opening, collection, deck editor.
- Duel: `hostDuel` in duel-host.js runs `createDuel` and the CPU player in a Web Worker. The human's `ask` returns a promise that settles on a click. Use `context.view` for drawing; never query the engine for hidden cards.
- Reuse `automatic()` from bot.js for zone choice and sorting. Prompts needing real UI: idle, battle, chain, card, tribute, sum, unselect, yes/no, option, position, declare Type, declare card name.
- Do not prompt on every possible chain: pass silently when `spe_count` is 0 and the choice is not forced. A setting turns every prompt on.
- Engine prompts and events name every card, hidden ones included. duel-ui.js passes them through `visible()`; keep doing that for anything new.
- Must work on a phone, by keyboard, and with card images blocked.
- Done when a person can play from starter deck to beating The Curator with progress saved.

**B. CPU player** (bot.js)
- Must keep playing only from `context.view`; no peeking.
- Done when it uses Fusion and Synchro monsters sensibly and tests still show no problems.

**D and F. Content** (campaign-data.mjs)
- Add packs and opponents only here. The build rejects unknown cards, illegal copies and decks that are not 40 cards.
- Eras 2 and 3 first need build-data.mjs to support a rules mode, card list and card versions per era.

## Rules for every chat
1. One owner per file at a time. Say in the Status table which chat has it.
2. Run `npm test` before saving, and `npm run test:screens` after changing a screen. Both must pass.
3. The c-crescent/duel-campaign repository is the source of truth for code and for this plan.
4. Log decisions and status changes here.

## Risks and open questions
- **Grind:** completing one booster costs about 8,400 to 9,700 DP. Repeat wins pay 120 to 350. At 39 boosters that is roughly 350,000 DP, or well over 1,000 wins, before the other 936 cards. Proposed target: the full collection in about 300 wins, through larger rewards, box deals and milestones.
- **CPU quality:** hundreds of era 2 and 3 cards only work in combos. The CPU is the part of the road map most likely to take longer than planned.
- **Difficulty jump:** a bot with an unmodified starter beats opponents 1 and 2 about 82% and 50% of the time, then 14 to 20% for 3 and 4. Upgrades should help, but this is unmeasured.
- **Card wording by era:** default scripts use modern errata. Only some cards have period versions (about 190 Goat, 69 Pre-Errata overall), so eras 2 and 3 will not be perfectly period-accurate.
- **Rights:** the project is unofficial and uses Konami's names, art and text. Free and open source does not remove that risk.
- **Hosting:** GitHub Pages at https://c-crescent.github.io/duel-campaign/. `.github/workflows/pages.yml` tests, builds and publishes every push to `main`. The site is public. data.json is committed, so builds don't download card sources and card versions stay fixed until someone runs `npm run data`.
- **Owner to decide:** the grind target (proposed: about 300 wins). The other assumptions above stand unless the owner changes them.
