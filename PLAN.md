# YGO campaign: master plan

Read this first in any chat that works on the game. Update the Status table when a workstream changes.
Last updated: 29 December 2026.

## The game
Single-player, in the browser, free and open source. No online play.
Loop: pick a starter deck -> duel CPU opponents -> earn DP -> open packs -> improve the deck -> face stronger opponents -> complete the collection.

## MVP 0.1 (current target)
Decided by the owner on 29 December 2026: a few playable decks (the old Yugi and Kaiba starter decks) and a working CPU player.

- In: choose a deck, choose which deck the CPU plays, duel, see the result.
- After 0.1: opponent ladder, DP, shop, packs, collection, deck editor and saved progress. Their rules already work in campaign.js; they have no screens. Nothing in 0.1 depends on them.
- Measured: with both sides played by the CPU, Yugi beats Kaiba 222 to 178 over 400 duels, so the match is close to even.

## Decided by the owner
- Single-player only. Open source is fine. No plans to charge.
- Semi-adventure structure: starter decks, packs, CPU ladder, collection.
- Three eras, ending with 5D's at YF01 (Dark Highlander, 5D's manga vol. 1, North America, July 2011).

## Working assumptions (made by Claude; the owner can change any of them)
- "Three eras" means Duel Monsters, GX and 5D's. The pool is the main boosters below, plus chosen starter decks. Structure decks, tins and most promos are left out for now.
- Dark Highlander is the final reward of the game.
- Opponents are original characters, not characters from the show.
- Deck limits in era 1: EDOPro's April 2005 Goat list, but cards forbidden there are allowed at 1 copy.
- Images are linked from YGOResources (small, blank text box), so the interface must show card text itself.

## Scope
| Era | Boosters | New cards | Engine rules (proposed) |
|---|---|---|---|
| 1. Duel Monsters | 14: LOB MRD MRL PSV LON LOD PGD MFC DCR IOC AST SOD RDS FET | 1,414 | MODE_GOAT |
| 2. GX | 13: TLM CRV EEN SOI EOJ POTD CDIP STON FOTB TAEV GLAS PTDN LODT | 958 | Open: MODE_GOAT or MODE_MR1 |
| 3. 5D's | 12: TDGS CSOC CRMS RGBT ANPR SOVR ABPF TSHD DREV STBL STOR EXVC | 1,205 | MODE_MR1 (MODE_MR2 is the 2011 rules) |

Total 3,577 cards, including 82 Synchro, 110 Fusion and 18 Ritual Monsters. The survey found scripts for the pool; the one gap was an alternate passcode of Red-Eyes Darkness Metal Dragon. Era 2 and 3 cards have not been duel-tested.

## Status
| # | Workstream | State | Next step |
|---|---|---|---|
| A | Engine and rules | Working for 527 cards. 500 of 500 random-card duels finished, no script errors | Test era 2 and 3 pools |
| B | CPU player | Working; simple rules of thumb with a skill setting | Combos, Fusion and Synchro play |
| C | Campaign logic | Working: saves, packs, unlocks, shop, deck checks | Tune economy (see Risks) |
| D | Content, era 1 | First 4 of 14 boosters, 2 starters, 8 opponents | Remaining 10 boosters |
| E | Interface | MVP 0.1 built: deck choice, duel and result. Playable by a person | Owner playtest, then the campaign screens |
| F | Content, eras 2 and 3 | Not started | After D and E |

Order: finish MVP 0.1, then the campaign screens (rest of E). B and D can run beside it.

## Workstream briefs
Each can be a separate chat in this project. Start it with: "Read PLAN.md and README.md, then take workstream X."

**E. Interface** (ui.js, duel-ui.js, card-ui.js, index.html, style.css)
- Built: starter choice, duel, result. Still to build: opponent ladder, shop, pack opening, collection, deck editor.
- Duel: `createDuel({ data, decks, ask, onEvents })`. The human's `ask` returns a promise that settles on a click. Use `context.view` for drawing; never query the engine for hidden cards.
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
2. Run `npm test` before saving. "problems" must be empty.
3. The c-crescent/duel-campaign repository is the source of truth for code and for this plan.
4. Log decisions and status changes here.

## Risks and open questions
- **Grind:** completing one booster costs about 8,400 to 9,700 DP. Repeat wins pay 120 to 350. At 39 boosters that is far too slow; needs larger rewards, box deals or milestones.
- **Difficulty jump:** a bot with an unmodified starter beats opponents 1 and 2 about 82% and 50% of the time, then 14 to 20% for 3 and 4. Upgrades should help, but this is unmeasured.
- **Card wording by era:** default scripts use modern errata. Only some cards have period versions (about 190 Goat, 69 Pre-Errata overall), so eras 2 and 3 will not be perfectly period-accurate.
- **Size:** about 1.2 MB of data for 527 cards; the full pool may reach roughly 8 MB. Consider loading per era.
- **Rights:** the project is unofficial and uses Konami's names, art and text. Free and open source does not remove that risk.
- **Hosting:** GitHub Pages at https://c-crescent.github.io/duel-campaign/. `.github/workflows/pages.yml` tests, builds and publishes every push to `main`. The site is public. data.json is committed, so builds don't download card sources and card versions stay fixed until someone runs `npm run data`.
- **Owner to decide:** GX rules mode; whether structure decks and tins belong in scope.
