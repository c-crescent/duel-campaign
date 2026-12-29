# Duel campaign (working title)

Single-player browser Yu-Gi-Oh! campaign: start with a starter deck, win duels, open packs, complete the collection.
Rules come from EDOPro's engine (`ocgcore-wasm`). Licence: AGPL-3.0-or-later. Unofficial; card names, text and art belong to Konami and its partners.

## Setup
Needs Git, Bash and Node 22 or newer.

    npm install
    npm run build    # the whole game in one file, out/index.html. Open it in a browser
    npm test         # exact checks, 200 random-card duels, win rates, economy simulation. Fails on any problem
    npm run test:screens   # builds, then plays whole duels in Chrome. Set CHROME_PATH if Chrome isn't found

`data.json` holds the cards the game uses and is committed. Only to change the cards:

    ./setup.sh       # once: downloads the card files the game uses (about 16 MB) into .sources/, rebuilds data.json
    npm run data     # after each content change; fetches scripts for new cards. Commit the new data.json

## Hosting
Every pull request is tested by `.github/workflows/test.yml`. Each push to `main` is tested, built and published to https://c-crescent.github.io/duel-campaign/ by `.github/workflows/pages.yml`.

## Files
| File | Role |
|---|---|
| card-pool.csv | Checklist of the 4,514 TCG cards released before YF01. Not read by the game yet |
| campaign-data.mjs | Content: packs, opponents, decks, rewards. Edit this to add content |
| build-data.mjs | Checks content; exports cards, scripts, set lists and image links to data.json |
| engine.js | Runs a duel. Asks each player for decisions; hides what a player may not see |
| bot.js | CPU player. Only sees its own view of the duel |
| engine-worker.js, duel-host.js | Run the engine and CPU player off the screen's thread, so the page can end a duel the engine is stuck in |
| campaign.js | Save data, currency, pack pulls, unlocks, deck rules. No interface code |
| ui.js | Deck choice, menu and result screens. Entry point of the page |
| duel-ui.js | Duel screen: draws the player's view, turns clicks into answers for the engine |
| card-ui.js | Draws cards and card facts. A drawn card shows when its picture can't load |
| index.html, style.css | Page shell and styles |
| checks.test.mjs | Exact checks: hidden cards, limits, records, packs, shop, saves, and a few known card results |
| test.mjs, duel-worker.mjs | Stress test, win rates, economy simulation. Workers play the duels |
| screens.test.mjs | Plays whole duels on the built page at computer and phone size |
| replay.mjs | Replays a duel record saved from the game: `node replay.mjs duel-123.json` |
| build.mjs | Bundles everything into one HTML file |
| .github/workflows/pages.yml | Tests, builds and publishes the site |
