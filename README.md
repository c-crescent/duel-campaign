# Last Draw

A single-player Yu-Gi-Oh! game that runs in your browser. Play the campaign from a starter or structure deck to every one of the 4,515 cards released before YF01, or jump into a single duel against the computer.

**[Play it here](https://c-crescent.github.io/duel-campaign/).** There is nothing to install and no account. It works on a computer, or on a phone held upright.

**[Download the Windows app](https://github.com/c-crescent/duel-campaign/releases/download/windows/YGO-Classic-Setup.exe)** (YGO Classic) to play the same game in a window of its own. It updates itself: a new version downloads while you play and is installed when you close the game. The installer isn't signed, so Windows may warn about it: choose **More info**, then **Run anyway**. The app keeps its own progress. To bring yours from the browser, press **Download** in the browser's **Settings**, then **Load a file** in the app's.

[PLAN.md](PLAN.md) has the road map and [CHANGELOG.md](CHANGELOG.md) says what each version contains.

## The campaign
Press **Campaign** and choose a starter deck, or one of the five structure decks of 2005. The campaign's menu has **Duel**, **Deck Construction**, **Shop** and **Collection**. Beat opponents to earn DP, spend it on booster packs, starter and structure decks or single cards, and build a stronger deck. In Deck Construction, cards can also be dragged: from the storage onto the deck or the Main or Side tab, from one deck to another by its tab, and back to the storage. On a touch screen, rest a finger on a card to pick it up. **View** beside a deck's ban list, or the list's name on the opponent screen, shows the cards it forbids and limits. In the shop, the magnifying glass beside a pack or deck lists its cards, locked or not, and marks the ones you have. The one beside an opponent's name lists their deck, once they will duel you. With a mouse, resting on a card anywhere in the game shows all of it. One won duel beats a boss, and you can also play a best-of-three match against them for more DP: between its games you can swap cards with your Side Deck one for one, and whoever lost the last game chooses who goes first. There are three chapters, Duel Monsters, GX and 5D's, with 90 opponents, 39 boosters and 32 other packs (Duelist Packs, Hidden Arsenal, reprint sets) that open as you win. Cards that never came in a booster are won from opponents or found in a special pack, so every card can be collected. In the Collection, search a card by name to see every set it was printed in. Your progress is kept in this browser; **Settings** on the main menu downloads a copy, loads one or starts over.

## How to play
1. Press **Free Duel**, then **Starter Decks**. Choose your deck, and the deck the computer plays. The decks are the ones sold at the time, so some are stronger than others; each shows its strength. The magnifying glass beside a deck's name lists every card in it with its text.
2. Press **Start the duel**. Who goes first is random. Both sides start with 8000 life points and 5 cards.
3. When it's your move, the cards you can use have a thin outline. Drag one from your hand to a zone, and it asks what you want: Summon or Set a monster, Activate or Set a Spell or Trap. Drag your monster onto a target to attack, or onto the computer's life points when it has no monsters. Choosing a card and pressing a button does the same.
4. The list to the right of the board shows every phase of the turn. The ones you can move to now are outlined: **Battle**, **Main 2**, **End turn**.
A card whose effect lasts a number of turns shows how many have been counted, as in **1/3** on Swords of Revealing Light. An effect that goes on after its card has left the field is listed under the phases.
An effect that shows you cards and lets you take one, such as Confiscation, asks in the same place: choose from the cards shown. The dimmed ones can't be chosen.
5. When the computer does something your cards can answer, the game asks in the middle of the board if you want to respond. The cards that can are highlighted yellow: press **Respond**, then choose one, even if it's the only one. You can still change your mind with **Back** until you have made the last choice the card asks for, such as what to discard and what to destroy. **Look at the board** puts the question away until you choose **Show the question**.

You win when the computer's life points reach 0 or it has to draw from an empty deck. The same goes for you. The rules are those of 2005, before Synchro, Xyz, Pendulum and Link Monsters. Duels with GX or 5D's cards use the rules of 2008, which add Synchro Monsters.

**Boss decks.** Press **Free Duel**, then **Boss Decks**. All nine are open from the start. Choose one for yourself, or pick one for the computer from **The computer plays**, which also lists the starter decks. It is a single duel with the deck as the boss first plays it, with no Side Deck.

Good to know:
- **Sound effects** play in the menus, in duels and when a duel ends. Turn them off or set their **Volume** in the duel's menu or in **Settings**, which can also turn off **Button sounds** alone.
- **Your portrait** shows by your life points in a duel. Choose an image for it in **Settings**: it is cut to a square and kept in this browser only, apart from your campaign save. Without one, your deck's strongest monster is shown.
- **Fast duels** in the menu shortens the animations. They're off if your device asks for reduced motion.
- Choose any card you can see to read it, or its name in the duel log. On a phone its details drop from the top; tap anywhere else to close them. In Deck Construction, press **Read** or the card's picture. Choose a Graveyard to look through it.
- **Menu** holds the duel log, faster duels, a setting to be asked at every chance to respond, one to take your choices without **Confirm** or a second button, and **Give up**.
- **Number keys** answer in a duel. Each choice shows its number: what a chosen card can do, the answers to a question, or the cards laid out in one. **0** is the tenth. **Q** moves to the Battle Phase, **W** to Main Phase 2 and **E** ends the turn.
- **Right click** is part of the game. In Deck Construction it adds a card from the storage (to the Side Deck while that tab is open) or takes one out of the deck; between the games of a match it moves a card to or from the Side Deck; in a duel it backs out of what you have chosen, and then of a response, as Escape does; with nothing chosen it answers **Don't respond** (or **No** to a yes or no question); on your turn it asks whether to go to the next phase, and a second right click closes that; or it skips ahead through what is playing until the game next needs you.
- A dragged card goes to the zone you drop it on. Otherwise the game picks the zone.
- Drop a high-level monster onto one of yours to Tribute that one, and an Equip Spell onto the monster it should equip.
- Your deck choice and settings are remembered. A duel is not: closing or reloading the page ends it.
- Card pictures, and the photos of packs and starter decks in the campaign, come from the internet. Without them the game draws its own and still works.

### Reporting a problem
Press **Save duel record** in the menu or on the result screen, then [open an issue](https://github.com/c-crescent/duel-campaign/issues) and attach the file. It holds both decks and every choice made, so the duel can be replayed exactly.

If a duel freezes, the page offers to end it after about 5 seconds. You can still save the record.

## For developers
Rules come from EDOPro's engine (`ocgcore-wasm`).

### Setup
Needs Git, Bash and Node 22 or newer.

    npm install
    npm run build    # the whole game in one file, out/index.html. Open it in a browser
    npm test         # exact checks, 200 random-card duels over the three eras, every card in a deck, every pair of starters and each opening structure deck against them, win rates, economy simulation. Fails on any problem
    npm run test:screens   # builds, then plays whole duels in Chrome. Set CHROME_PATH if Chrome isn't found

`data.json` holds the cards the game uses and is committed. Only to change the cards:

    ./setup.sh       # once: downloads the card files the game uses (about 40 MB) into .sources/, rebuilds data.json
    npm run data     # after each content change; fetches scripts for new cards. Commit the new data.json

### Hosting
Every pull request is tested by `.github/workflows/test.yml`. Each push to `main` is built and published to https://c-crescent.github.io/duel-campaign/ by `.github/workflows/pages.yml`, which tests it first unless a pull request's checks already passed on the same files.

### The Windows app
`windows/` wraps the built page in Electron. After each publish to the site, `.github/workflows/windows.yml` builds the installer and puts it in the [windows release](https://github.com/c-crescent/duel-campaign/releases/tag/windows), where installed apps look for updates when they start and every hour. A pull request that changes `windows/` is tested on a Windows machine: an older version is installed and has to update itself and keep its save. To run the app from here (on any system): `npm run build`, then `npm install` and `npm start` in `windows/`.

### Releasing
1. Set `version` in package.json (and run `npm install` to update package-lock.json), add the version to CHANGELOG.md and update PLAN.md.
2. Merge to `main` and wait for the Pages workflow to pass.
3. Create a GitHub release from that commit, tagged `v` and the version in PLAN.md, such as `v0.1`. Use the changelog entry as its notes and attach `out/index.html`, built from the tag.

### Files
| File | Role |
|---|---|
| PLAN.md, CHANGELOG.md | Scope, decisions, road map and status; what each version contains |
| card-pool.csv | The 4,514 TCG cards released before YF01. Every one is in the game |
| releases.csv | When each set number came out. A card's era in card-pool.csv has to agree with it |
| catalog.mjs, catalog.json | Which sets hold which cards, at what rarity, and each card's picture |
| campaign-data.mjs | Content: packs, opponents, decks, rewards. Edit this to add content |
| art/ | The few product photos kept here, where TCGplayer has none |
| structure-decks.mjs | The structure decks the shop sells, and the checkpoint each opens at |
| build-data.mjs | Checks content; exports cards, scripts, set lists and image links to data.json |
| card-roles.mjs | Works out what each Spell and Trap is for, so the CPU can judge it. Add a card here when the build asks |
| engine.js | Runs a duel. Asks each player for decisions; hides what a player may not see |
| bot.js | CPU player. Only sees its own view of the duel |
| planner.js | The CPU's look ahead: tries lines of play and attacks in trial duels built from its view |
| versus.mjs | Measures a change to the CPU: `node versus.mjs` plays bot.js against the CPU on main, both with the same deck |
| engine-worker.js, duel-host.js | Run the engine and CPU player off the screen's thread, so the page can end a duel the engine is stuck in |
| campaign.js | Save data, currency, pack pulls, unlocks, deck rules. No interface code |
| ui.js | Main menu, free duels, settings and result screens. Entry point of the page |
| back.js | Makes the browser's Back button close what is open |
| menu-ui.js | The menu layout: the menu on the right and the panel that slides in beside it |
| deck-ui.js | Deck construction: the list of decks, and the editor with the Main, Side and Extra Decks and the storage with its filters |
| drag.js | Dragging a card from one list to another, with a mouse or a finger |
| campaign-ui.js | The campaign screens: opponents, shop, collection, deck editor and save files |
| duel-ui.js | Duel screen: draws the player's view, turns clicks and drags into answers for the engine |
| sound.js | Sound effects: where the files are and how loud each plays |
| player-portrait.js | The player's own portrait: cuts the image they choose square, keeps it in the browser, and its part of Settings |
| motion.js | Card animations: one recipe for each thing that can happen to a card |
| toss.js | Coins and dice, and the coin toss before a duel |
| icons.js | The icons for Summon, Set, Activate and so on |
| card-ui.js | Draws cards and card facts. A drawn card shows when its picture can't load |
| index.html, style.css | Page shell and styles |
| checks.test.mjs | Exact checks: hidden cards, limits, records, packs, shop, saves, and a few known card results |
| test.mjs, duel-worker.mjs | Stress test, win rates, economy simulation. Workers play the duels |
| screens.test.mjs | Plays whole duels on the built page at computer and phone size |
| replay.mjs | Replays a duel record saved from the game: `node replay.mjs duel-123.json` |
| coverage.mjs, coverage-duel.mjs | Finds cards whose effects never ran: `node coverage.mjs random 4250`, then `node coverage.mjs cards 150` sets up duels around the rest. Run by hand |
| build.mjs | Bundles everything into one HTML file |
| windows/ | The Windows app. main.js: its window and updates; pack.mjs: copies the game in and sets the version; electron-builder.yml: the installer and where updates come from; update.test.mjs: the update test |
| .claude/skills/ui-ux-pro-max | UI UX Pro Max (MIT, licence inside), a design reference Claude reads when working on screens. Copied from github.com/nextlevelbuilder/ui-ux-pro-max-skill at c5bf3c9. Not part of the game |
| .github/workflows/ | test.yml tests pull requests; pages.yml builds and publishes the site, testing what no pull request tested; windows.yml builds, tests and publishes the Windows app |

## Portraits
The portraits of opponents are not part of this repository. The game links to the Yu-Gi-Oh! Duel Links portraits on [Yugipedia](https://yugipedia.com/wiki/Category:Yu-Gi-Oh!_Duel_Links_character_portrait_images). The art belongs to Konami and its partners. An image the player chooses as their own stays in their browser and is never sent anywhere.

## Card back
Pictures of the 15 World Championship prize cards that YGOResources lacks are linked from Yugipedia too, and are not part of this repository. The art belongs to Konami.

The card back is not part of this repository either. The game links to [Yugipedia's picture of the English one](https://yugipedia.com/wiki/File:Back-EN.png), at 250 pixels wide, and draws its own when that doesn't load. The art belongs to Konami.

## Sound effects
The sounds are not part of this repository. The game links to them in [Lahrenheit's EDOPro sound pack](https://github.com/Lahrenheit/EDOPRO-Soundpack), at one fixed commit. Its [credits](https://github.com/Lahrenheit/EDOPRO-Soundpack/blob/master/CREDITS.md.txt) say:

- CC BY 3.0: the draw sound ([MTJohnson](https://freesound.org/people/MTJohnson/sounds/444431/)), the coin toss ([bone666138](https://freesound.org/people/bone666138/sounds/198877/)), the dice roll ([Aiwha](https://freesound.org/people/Aiwha/sounds/250714/)) and removing a counter ([MikeOscarFoxtrot](https://freesound.org/people/MikeOscarFoxtrot/sounds/484380/)).
- CC0: adding a counter, attack, damage, equip, flip, gaining life points, the next turn, a phase, Set, shuffle and Summon, all from freesound.org.
- Activate, destroyed and Special Summon come from "YGOPro Percy sound effects", with no licence stated.
- Banished, direct attack, token, chain, a negated effect (info), reveal, question, button and menu have no credit.

The tunes for winning, losing and drawing a duel are made by the game itself (sound.js).

## Licence
The code is AGPL-3.0-or-later; see [LICENSE](LICENSE). This is an unofficial fan project. Card names, text and art belong to Konami and its partners.
