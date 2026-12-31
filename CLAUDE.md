# Duel campaign

Single-player browser Yu-Gi-Oh! campaign.

Read PLAN.md for scope, decisions, status and next steps; README.md for file roles.

- First time: `npm install`. data.json is committed, so building and testing need nothing else.
- Before changing cards: `./setup.sh` once (downloads the card files the game uses, about 40 MB, into .sources/).
- After editing campaign-data.mjs or build-data.mjs: `npm run data`, and commit data.json.
- Before every commit: `npm test`. It fails if anything is wrong. After changing a screen, also `npm run test:screens`.
- To look into a reported duel, check out the commit in its record's "build" and run `node replay.mjs <record>`.
- `npm run build` writes the whole game to out/index.html. The MVP 0.1 scope is in PLAN.md.
- engine.js, bot.js and campaign.js contain no interface code. Keep it that way.
- The CPU and the interface may only read duel state through `context.view`, never hidden cards.
- Opponents are characters from the three series, and each era's bosses are its protagonist. (GX and 5D's still have the original characters until their change lands.) Don't copy the show's lines or draw its characters; portraits are linked, never stored.
- When a decision or status changes, update PLAN.md in the same commit.
- The project is AGPL-3.0-or-later.
