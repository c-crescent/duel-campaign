# YGO campaign: master plan

Read this first in any chat that works on the game. Update the Status table when a workstream changes.
Last updated: 2 January 2027.

## The game
Single-player, in the browser or as a Windows app, free and open source. No online play.
Loop: pick a starter or structure deck -> duel CPU opponents -> earn DP -> open packs -> improve the deck -> face stronger opponents -> complete the collection.

## MVP 0.1 (released 29 December 2026)
The owner marked it as released. CHANGELOG.md lists what each version contains. 0.2 followed the same day, and 0.3, the campaign with every card, on 30 December. 0.4, with 90 opponents and upright phones, followed on 31 December. 0.5, with opponents from the three series, portraits and the Windows app, followed on 1 January 2027. Its content and that of 0.6 are in the game, so what is left before 1.0 is real play and balance.
Scope decided by the owner on 29 December 2026: a few playable decks (the old Yugi and Kaiba starter decks) and a working CPU player.

- In: choose a deck, choose which deck the CPU plays, duel, see the result.
- After 0.1: opponent ladder, DP, shop, packs, collection, deck editor and saved progress. Released in 0.3.
- Measured: with both sides played by the CPU, Yugi beats Kaiba 222 to 178 over 400 duels, so the match is close to even.

## The whole card pool (released in 0.3)
All 4,515 cards are in data.json and can be duelled with: 1,628 from era 1, 1,218 from era 2 and 1,669 from era 3 (Dark Highlander included). The road map below first added cards era by era with their opponents; the owner asked for every card at once. The campaign holds all three eras, so what is left of 0.4 to 0.6 is real play and balance.

- Versions: the 2005 version for era 1 cards, the pre-errata version for later cards where EDOPro has one, otherwise the current one.
- Rules: a duel with any era 2 or 3 card uses MODE_MR1, otherwise MODE_GOAT.
- Limits: a duel follows the ban list of the opponent's checkpoint (see Ban lists). A card's own limit in data.json is the most any of those lists allows. Free Duel applies no list.
- Free Duel also offers every boss's deck to both sides, all open from the start: one duel, no Side Deck. It replaced the random decks (31 December 2026).
- Every card is in data.sets under each pre-YF01 product card-pool.csv names, with its rarity. Cards with no rarity on record count as commons, and the World Championship prize cards as Secret Rares.
- The CPU's roles for the new Spells and Traps come from their scripts and card text. They are not checked card by card, so expect some poor plays.
- Tested: every card loads; 20,000 random duels over the three eras (see Status).

## Decided by the owner
- Single-player only. Open source is fine. No plans to charge.
- One won duel beats a boss and opens what comes next. Each boss also offers an optional best-of-three match that pays more (the owner, 31 December 2026). This replaces the best-of-three bosses of 30 December.
- Duel Monsters has checkpoints, each ending in a mini-boss who can be played best-of-three and plays a tournament deck of that time (30 December 2026).
- Ban lists bind every deck: the player's, every opponent's and both of a boss's (the owner, 1 January 2027, after a player's report). This replaces the bosses' exemption of 30 December 2026, which was for recorded tournament decks; those all keep to their lists as they are.
- The CPU's strength comes from the deck lists, not from how it plays. Every opponent is at least competent (30 December 2026).
- 0.4 also rebuilds the other 17 Duel Monsters decks, makes the CPU smarter and fixes the engine crash. The reward target stays at about 300 wins to own every card (30 December 2026).
- GX and 5D's get three checkpoints each, as Duel Monsters has, with the six boss decks of the 0.5 and 0.6 plan (30 December 2026).
- A duel uses the ban list of the opponent's checkpoint, for both sides. Moving between checkpoints may mean changing the deck; with so many cards, that is welcome (30 December 2026).
- Nine opponents and then a boss at each checkpoint, 90 in all, and all nine must be beaten to reach the boss, for a sense of progression (31 December 2026). This replaces 5 a checkpoint. The older CPU decks of the Yu-Gi-Oh! World Championship games on GBA and DS may be consulted.
- Semi-adventure structure: starter decks, packs, CPU ladder, collection.
- Three eras, ending with 5D's at YF01 (Dark Highlander, 5D's manga vol. 1, North America, 5 July 2011).
- Every unique card released in the TCG before YF01 must be available in the game, not only booster cards (29 December 2026). card-pool.csv is the checklist.
- Tests cover our own code thoroughly and treat EDOPro's rules and card scripts as trusted. For the engine: every card loads, duels finish, and a few known card results (29 December 2026).
- Starter decks stay as printed, although they are uneven. The deck choice shows each one's strength (29 December 2026).
- Packs and starter decks show a photo of the original product, and our own pack or box design when it can't load (29 December 2026).
- The CPU in 0.2 should play sensibly. Deeper strategy waits for 0.4 (29 December 2026).
- No separate full-pool test (29 December 2026).
- The duel screen (29 December 2026): cards can be dragged, and a card dropped on the board shows its choices there. Phases are a fixed vertical list to the right of the board, life points are to its left with the computer on top, and nothing sits between the two halves. The board is centred, with the card preview on the left and the log on the right. 0.2 waits for this. No lines that tell the player what to do next; a prompt appears only when the game needs a specific choice. Buttons that belong to a card, Confirm included, sit beside that card. A move is announced in a small strip over the bottom of the computer's hand, not over the board. Every panel and dialog is dark.
- Duel prompts and phases (30 December 2026): a question that asks whether to respond or use an effect is a popup in the middle of the board, which can be put away to look at the board. It only asks Respond or Don't respond, never lists the cards: the ones that can respond are highlighted yellow where they are. A response can be taken back until its last choice, costs and targets included (the owner, 31 December 2026). The engine can't undo a step, so `runDuel` starts the duel again from its seed and gives every earlier answer again, which takes about 0.1 seconds in a long duel. It can't be taken back once the card has asked for everything, the computer has had to choose something, or a card has been drawn, revealed or shuffled or a coin or die tossed. Activations from the player's own turn (Main and Battle Phase) are unchanged. Each new phase is announced briefly in the same place. A setting, on by default, keeps the Confirm on chosen cards; turned off, the duel takes a choice at once (30 December 2026, the owner asked for as few clicks as possible): a choice of cards as soon as nothing can be added to it, the chosen card that responds without pressing Activate (after Respond the card is always chosen by hand, even when only one can, so that there is a way back: the owner, 31 December 2026), a card dropped where it can do one thing, and a choice that has only one answer and no Cancel. Real decisions are still asked: Yes or No, attack or defense, which of two effects, stopping short of "up to", and Continue after cards are revealed. An effect that shows cards and then asks for one of them (Confiscation, Pot of Duality) is one step: the choice is made in the popup that shows them, with the ones that can't be chosen dimmed (the owner, 31 December 2026).
- Hotkeys (30 December 2026): the number keys press the choices in front in a duel, in reading order, with 0 for the tenth: what a chosen card can do, otherwise the cards and buttons of a question. Cards on the table have no key. The phases that can be moved to have fixed letters (the owner asked for QWER, as needed): Q Battle, W Main Phase 2, E End turn; R is unused. The keys show only with a mouse and keyboard. Claude chose numbers for the other choices, and the fixed order of the letters; the owner can change either.
- Nothing is written under the player's hand (30 December 2026), which replaces the line that was kept there for a choice. Questions, lists of cards, piles being looked through and the offer to end a stuck duel are popups over the board. A choice made on the table has its line, with Cancel or Done, over the computer's hand.
- The computer's cards face it (30 December 2026): on the board, in its piles and in its hand they are turned 180 degrees, not mirrored. ATK, DEF and counters stay upright. A direct attack is animated towards the defender's hand, not their life points.
- A choice between attack and defense is shown as the card itself (30 December 2026): upright for attack, sideways for defense, on its back when face-down. That covers the position question, Summon and Set for a monster, and switching position.
- Animations (29 December 2026): draw, Set, Normal Summon, Special Summon, Spell, Trap, destroyed, banished, returned to hand or deck, flipped face-up, changed position. Tribute and discard (30 December 2026).
- Attacks (31 December 2026; Claude chose the look): declared, the attacker draws back and a red arrow points at the target, which for a direct attack is the hand. Cards can respond at that point, so the blow comes only when the battle is fought: the attacker charges, the blow flashes with two slashes, and an attacked monster shakes. An attack that is stopped never charges.
- Card names in the duel log (the owner, 2 January 2027): resting on or tapping one shows the card, as on the board, and they are coloured so that they stand out. Claude's choice: the colour of the card's frame.
- Turn counters (the owner, 2 January 2027): effects that last a number of turns, such as Swords of Revealing Light, show their counter. Claude's choices, for the owner to change: it reads as counted over total (1/3), not turns left; an effect whose card has left the field (Final Countdown, the viruses) is listed under the phases, with a bar in the colour of its side. Spell Gear and Planet Pollutant Virus show none, because their scripts report no count (TURN_COUNTS in engine.js).
- Lost life points (the owner, 30 December 2026): the minus amount shows at the target, a hand or a monster, and together with the destroyed animation when a monster is destroyed. Claude's choices: the target is the damaged player's monster in the battle or the one being destroyed, otherwise their hand (direct attacks, effects and costs). Gained life points still show at the life total.
- Menus and theme (29 December 2026): sleek and minimal, after the owner's reference picture (slate, pale steel, a teal accent, cut corners). The main menu is Campaign, Free Duel and Settings. Campaign and Free Duel use the same layout, named by the title in the strip across the top, with Back at the right end of the same strip (the owner moved both there from the bottom, 30 December 2026); Campaign holds Duel, Deck Construction, Shop and Collection. A menu's screens slide in from the left and the menu stays on the right. Only lists scroll.
- Collection search and counts (the owner, 31 December 2026, from a mockup): each set in the list shows owned over total, at the right. A search box matches card names loosely and gives one result a set the card was printed in, with its rarity; choosing one opens that set at the card. No line says how many of the chosen card are owned. No alternate artwork.

- Phones are played upright (the owner, 31 December 2026, choosing it from mockups). This replaces playing on its side. A touch screen on its side and shorter than 500px asks to be turned upright. In a duel, top to bottom: the opponent's life points, hand and Menu; the board, five columns wide with the Deck, Graveyard, Extra Deck and Field Zone in a row on each player's outer edge; your hand; and the turn control along the very bottom, so it isn't pressed by accident (the owner). The menus' buttons are at the bottom, an open panel takes their place, and deck construction stacks the chosen card, the deck and the storage. There the chosen card is a short strip with its buttons (the Side Deck's says +1 Side), and **Read** or its picture opens the whole card over the lists, so the deck and storage each show two rows or more (31 December 2026, from a UI UX Pro Max review of upright phones).
- Card details on a phone open as a panel when a card is tapped, never below the hand (the owner, 30 December 2026). Upright, the panel drops from under the top strip, over the opponent's side, and a press anywhere else closes it. A card with choices has only the ✕ beside them, not a Close as well (the owner, 31 December 2026).
- UX and consistency (30 December 2026, from a review the owner asked to have applied): anything costly or that can't be undone is confirmed (buying a deck, giving up, erasing the campaign); Back in the browser or on Android closes what is open, and leaving the page during a duel warns; panels and dialogs are left with Close, and Back only leaves a mode; the main button is pale steel everywhere, and teal marks state.

- Opponents are characters from the show, with each era's protagonist as all three of its bosses, female characters preferred where possible, and portraits in the Duel Links style in place of the greeting lines (the owner, 31 December 2026). This replaces the original characters. All three eras are done, with more women in 5D's (Mina, Martha, Stephanie).
- A protagonist boss has two decks: the character's own in a single duel and the recorded tournament deck in the best-of-three (the owner, 31 December 2026). Claude's choice: Free Duel offers both.

- Coins and dice (the owner, 2 January 2027): effects that toss them play an animation, and a duel opens with a coin toss; on heads the player chooses to go first or second. Claude's choices, for the owner to change: on tails the opponent goes first; in a match the toss opens game 1 and any game after a draw, while the loser of a game still chooses the next; our own coin and die designs.

## Working assumptions (made by Claude; the owner can change any of them)
- Structure decks (the owner asked on 30 December 2026 for them in the shop's tabs, unlocked by beating the previous year's checkpoint). All 19 released before YF01 are sold, in a Structure decks tab of their own, in order of release (the owner, 31 December 2026). Claude's choices: each checkpoint stands for one year, from 2002 (Duel Monsters 1) to 2010 (5D's 3), and a deck opens when the boss of the year before its release is beaten. So the 2005 decks open after The Founder. The two decks of 2011 open after the 5D's 2009-10 boss, not after the campaign's last. A deck costs 800 DP, is bought once and adds every copy in it (structure-decks.mjs). Their cards can all be had without them.
- Starting decks (the owner, 31 December 2026): a new campaign starts with a starter deck or a structure deck. Claude's choice: of the structure decks, the five of 2005 (campaign-data.mjs, openingStructures), because later ones would outclass the first opponents. Over 600 CPU duels each against the six starters they win 46% to 77%.
- GX and 5D's starter decks (the owner asked for them on 31 December 2026, after a check of what the shop lacked): all six are sold in the shop's Starter decks tab for 400 DP, and are not offered to start a campaign or in Free Duel. Claude's choice, proposed to the owner: each opens like a structure deck, when the boss of the year before its release is beaten. Each holds one copy of every card (laterStarters in campaign-data.mjs).
- Other packs (the owner, 31 December 2026: "implement them all, reprint packs should make it easier to collect otherwise rarer cards, as like in real life"): the 13 Duelist Packs, Hidden Arsenal 1–4, Premium Pack 1–2, Dark Beginning 1–2, Dark Revelation 1–4, Dark Legends, Retro Pack 1–2 and Gold Series 1–4 are sold in the era tabs, with each set's own rarities (otherPacks in campaign-data.mjs). Tournament, Champion and Turbo Packs, tins, promos and Duel Terminal are not sold. Claude's choices, which the owner can change: each opens with the booster released before it; the cards per pack follow the real product; the prices are in PACK_FORMATS (campaign.js), each above what a pack can be turned back into. Duelist Pack 5 cards for 60 DP; Retro Pack 9 for 100; Dark Beginning, Revelation and Legends 12 for 130; Hidden Arsenal 4 Super and 1 Secret Rare for 400; Premium Pack 3 Super and 2 Secret Rare for 500; Gold Series 22 Commons and 3 Gold Rares for 400. A Duelist Pack's Super and Ultra chances are 1 in 5 and 1 in 14. Winning rewards stay as they were. The special packs hold only the cards no pack or deck sells (the owner, 31 December 2026): 19, 27 and 71 of them; collecting every card in the simulation then takes 316 wins. TCGplayer has no photo of Dark Beginning 1, Dark Legends, Rise of the Dragon Lords or The Dark Emperor, so the owner supplied them (art/, ownPhotos in campaign-data.mjs). The one-card promos and tip cards in real packs are left out.
- Deck prices: a starter deck costs 400 DP in the shop (the owner, 31 December 2026, since they are weaker than structure decks). A structure deck costs 800 DP.
- "Three eras" means Duel Monsters, GX and 5D's. A card belongs to the era of its first booster, or of its first TCG product if it was never in a booster. GX starts at The Lost Millennium, 5D's at the 2008 starter deck.
- Every set number is dated in releases.csv, from Yugipedia, and `npm test` fails when a card's era disagrees with those dates (30 December 2026). A series that ran for years, such as the Shonen Jump Championship prize cards or the magazine promos, is dated number by number: dating them by their first card had put 41 cards in the wrong era, Dark End Dragon (2009) in Duel Monsters among them.
- "Available" means the player can get it in the campaign and duel with it. A reprint or alternate artwork is not a separate card. Tokens don't count.
- The 15 World Championship prize cards count, including those that win a whole match. A duel here is a single game, so those effects need a house rule.
- GX and 5D's use MODE_MR1, the rules from 2008 to early 2011. One rules mode and one set of card versions then covers both eras.
- Dark Highlander is the final reward of the game.
- Ultimate and Gold Rares count as Ultra Rares, and Ghost Rares as Secret Rares. A pack from a set without the rarity it rolled gives the next one down.
- Ban lists are the TCG lists in force when each checkpoint's boss deck was played (banlists.mjs). Free Duel applies none. Duel Monsters' third checkpoint uses October 2004, in force when its boss deck was played in February 2005, although its boosters run to March 2005.
- Images are linked from YGOResources (small, blank text box), so the interface must show card text itself. YGOResources has no picture of 15 World Championship prize cards, so those are linked from Yugipedia (2 January 2027, after a tester's report; cardPhotos in campaign-data.mjs). Tokens have no picture.
- Menus (29 December 2026): Free Duel holds Starter Decks and Boss Decks. Settings holds the duel options and the campaign save file. Every menu's top button sits in the same place.
- Right click (the owner, 30 December 2026): the browser's own menu is off, except in text fields so text can still be pasted, and the right button is a game control. In Deck Construction it adds a copy from the storage (to the Side Deck while that tab is open) or takes one out of the deck; between the games of a match it moves a card between deck and Side Deck; in a duel it backs out, as Escape does (Claude's choice); with nothing to back out of, it answers "Don't respond" or skips the pauses until the player is next asked something (the owner picked both, 30 December 2026). It also answers "No" to a yes or no question, and when the move is the player's own it asks whether to go to the next phase, in the middle of the board with "No" already selected; a second right click closes it (the owner, 31 December 2026). A page can't move the mouse pointer, so "No" is focused instead. A question under half a second old isn't declined, so clicking to skip can't pass it by. A long press on a touch screen does nothing yet.
- Deck construction (29 December 2026): the whole window, with Main, Side and Extra Deck tabs and the storage with filters and sorts. The deck gets more room than the storage, and copy counts are badges at the bottom left of a card (the owner, 30 December 2026). Side by side, the deck view is exactly as wide as its columns of cards (at most 10) and the storage takes the rest. A card list elsewhere keeps no room for card details: a mouse previews a card, and choosing it opens a panel.
- Reading cards (the owner, 30 December 2026): a mouse resting on a card shows all of it, everywhere a card is drawn. Claude's choices: not where its text is already on show (the read box, the card panel, the duel's card column on a wide screen), and a touch screen keeps its taps. Each ban list can be looked through from the ban list choice in Deck Construction (View) and from the checkpoint's heading on the opponent screen.
- Opponents' decks (31 December 2026): the player can look through them from the opponent screen. Claude's choice, for the owner to change: every opponent who will duel is shown, beaten or not, with a boss's Side Deck. Locked ones are not.
- Locked opponents (the owner, 31 December 2026): every opponent and boss shows with name, portrait and place whatever the campaign's state, later eras included; only duelling and the deck wait. Bosses are named character first, as in Yugi (Duelist Kingdom).
- Card details (the owner, 30 December 2026): a colour for each fact, picked from four mockups. Level, attribute and card kind are coloured boxes, ATK is warm and DEF cool, and a changed stat is green or red. The card's text is not coloured by condition or cost. Claude's choice: notes in brackets are faded.
- Card type counts (the owner, 30 December 2026): one line under the deck's tabs, on phones too, with the tab's total and then its counts. Main counts Monsters, Spells and Traps; Extra counts Fusion and Synchro; Side counts all five. It replaces the line that gave the deck's size limits.
- Side Deck (29 December 2026, a working assumption): up to 15 cards that count towards copy limits and stay out of duels, because a duel here is a single game. Best-of-three matches come with 0.4 (see 0.4 plan).
- Portraits (31 December 2026): linked from Yugipedia's Duel Links portraits (`portrait` in campaign-data.mjs), never stored here. Neither Yugipedia nor anyone else was found to permit or forbid that. Where there is none, or it doesn't load, the art of the character's signature card shows (`face`).
- Portraits in a duel (1 January 2027): the owner asked for both by the life points, and for the player to upload their own. Claude's choices, for the owner to change: the image is cut square (from near the top of a tall one), made 256 pixels wide and kept in the browser under its own key, so a downloaded save doesn't hold it. Without one, the player has the art of their deck's strongest monster, as the computer does with a starter deck. Banished cards have a zone of their own (the owner, 2 January 2027, after the count squeezed the portrait): off the board, named, and there even while empty. On a computer it is between the life points and the board; on an upright phone, a line under the board for each side.
- Card back (the owner, 31 December 2026): the real one, linked from Yugipedia's picture of the English card (`.back` in style.css) and never stored here. Neither Yugipedia nor anyone else was found to permit or forbid that. When it doesn't load, the drawn back shows. Claude's choice, for the owner to change: the English back, not the Japanese one.
- Duel Monsters line-up (31 December 2026): the opponents keep their old ids and places in the ladder, so saves carry over. Within a checkpoint they are ordered by how often each beats the other eight with the CPU on both sides, so the story's order gives way to strength. The decks are the character's theme filled out with good cards of the time. The CPU figures in 0.4 plan are of the old decks.
- GX line-up (31 December 2026): the same rules as for Duel Monsters. The three bosses are Jaden (Freshman), Jaden (Neo-Spacian) and Jaden (Graduating). Measured over the starters and each other with the CPU on both sides, each tops or ties the top of their checkpoint. The CPU figures in 0.4 plan are of the old decks.
- 5D's line-up (31 December 2026): the same rules. The three bosses are Yusei (Fortune Cup), Yusei (Dark Signer) and Yusei (Grand Prix); their match decks are the old boss decks, Blackwing among them. Where an old opponent's deck fit a character's theme, the character took it with its slot; Trudge, Luna, Roman, Rex Goodwin and Yusei's own decks are new. Stephanie, Martha and Mina play decks the game already had.
- The game is called "Last Draw" (the owner, 30 December 2026). The repository and its address keep their names. The title is one line inside the striped strip at the top.
- Settings (31 December 2026, the owner asked to use the UI/UX Pro Max skill on the menu): each setting is a row with a switch, grouped by sound and speed, choices in a duel, and the campaign save, with Start over apart in the warning colour. The same rows are in the duel's menu, whose buttons stay on screen under them. Claude kept the game's own colours and fonts over the skill's suggested ones.
- Sound effects (the owner asked on 30 December 2026 for open source or Yu-Gi-Oh! ones, linked from elsewhere). Claude's choice: the EDOPro sound pack by Lahrenheit, linked at a fixed commit (sound.js; README.md has the credits). Most files are CC0 or CC BY 3.0; a few have no stated licence. On by default, with a setting to turn them off. No music.
- More sounds (31 December 2026, the owner approved Claude's plan): every press in the menus and the duel, the duel moments that were silent, and a tune for a win, loss or draw, made in code because the sound pack has none. The chain, info, reveal, question, button and menu files are not in the pack's credits. No hover sounds. One switch for all, until the sound controls below.
- Sound controls (1 January 2027, the owner asked for them in the settings). Claude's choice: under the switch for all sound, a volume slider from 0 to 100% (100%, the default, is as loud as before) and a switch for button and menu sounds. The duel's menu has the slider but not the button switch, to fit small phones.
- Infinite DP (1 January 2027, the owner asked for a button with a password in the settings, for debugging). The owner chose the password, `DEBUG_PASSWORD` in campaign-ui.js. Claude's choices, for the owner to change: it is readable by anyone in the source, so it only prevents accidents; infinite DP is a mark on the save (`infinite`), which leaves the real DP alone and can be turned off without the password; up to 99 packs can be bought at once.
- Dropdowns and checkboxes are drawn by the game, never the browser's own. Deck construction's buttons are -1, +1 (deck) and +1 (Side Deck, amber), in that order (30 December 2026).
- Dragging in deck construction (the owner, 30 December 2026): from the storage to the Main or Side Deck, and between decks by dropping on a tab. Claude added: dropping on the deck's cards works too, and dropping a deck card on the storage takes it out. A finger picks a card up by resting on it or setting off sideways, so an up or down swipe still scrolls (drag.js).
- Forgiving drops (the owner, 31 December 2026): a dragged card keeps the offset it was taken hold at, a drop counts when the pointer or the card's middle is on a place or within 48 px of it (`aim()` in drag.js), and text in a duel cannot be selected. Claude added: letting go back over the hand, or the list the card came from, puts it back unless it is squarely on a place.
- Cards with no copy left in storage (the owner, 2 January 2027): a card whose copies are all in the deck stays in storage, in greyscale, with a count of 0. It keeps its place in the sort, filters apply to it as to any card, and it can still be read.
- Prestige (the owner, 2 January 2027): once every opponent is beaten, the campaign's Duel screen offers it. It resets progress, keeps the cards, and each level adds 10% to DP income; the levels are shown. Claude's choices, for the owner to change: it clears the wins (opponents, shop and ban lists go back to the start) and keeps decks, DP, bought decks and the loss count; the 10% adds up (+10%, +20%, ...) and applies to duel pay, not to DP from extra copies, which would let packs turn a profit; no highest level; the level shows as a star and number beside the DP and the player's name in duels.
- Extra copies (the owner, 31 December 2026): each copy of a card past the third is turned into DP as soon as it arrives, at its rarity's sell price, and the game says so in text. A save from before is converted once, when it is opened or loaded. This replaces the Sell spare cards button. Claude's reading, for the owner to change: the line is three for every card, also one the game limits to fewer.
- Buying packs (30 December 2026): the shop's button says Buy and asks how many, 1 by default, up to what the player can pay for. Pack results show each card once, with copies badged bottom left, its rarity as a badge bottom right, and a light sparkle on new cards, with no text under the cards.
- Boss matches (built for 0.4, optional since 31 December 2026): a boss with `bestOf: 3` can be played as a single duel, which is enough to move on, or as a match, with the Side Deck used between its games. A single win pays the boss's first or repeat reward; a match win pays twice the repeat reward on top (MATCH_BONUS, a provisional amount the owner has not approved) and 10 more cards (MATCH_CARDS; the owner, 2 January 2027). Claude's choices, for the owner to change: every match win pays them, repeats included, and they are cards of the boss's era the player lacks, never the prize cards. A drawn or broken game counts for neither side. A coin toss decides the first game; after that the loser chooses, and the CPU always chooses to go first. DP and rewards are paid once, for the whole match. A card that wins the Match ends it. Giving up or leaving ends the match with no result, and a match isn't kept over a reload. The CPU makes its boss's hand-written swap from game 2 on. Free duels stay single games.
- Looking inside (the owner, 31 December 2026): every pack and deck in the shop has a magnifying glass that lists its cards, locked packs included. Claude's choices: booster cards go by rarity, rarest first; each card shows how many the player has and is dimmed at none; pull chances are not shown. The packs of an era not yet open are still not on the shelves.
- The shop and the opponent list have a tab for each era (29 December 2026). Tabs stay put; only the list under them scrolls.
- Packs in the shop are grouped by category under each era (the owner, 1 January 2027: testers were confused when a pack listed later unlocked earlier). Claude's choices: the groups are headings in one list, not more tabs; Dark Beginning, Revelation and Legends, Retro Pack and Gold Series are the Reprint sets; each group goes in the order its packs unlock (packGroups in campaign.js).
- Each checkpoint has ten opponents (the owner, 31 December 2026). The opponent list shows two rows of five tiles for each, boss last. It scrolls and opens at the next opponent to beat. An opponent's `checkpoint` names its row; without one, a row ends at each boss.

## Scope
| Era | Boosters | Booster cards | Other cards | Total | Engine rules |
|---|---|---|---|---|---|
| 1. Duel Monsters | 14: LOB MRD MRL PSV LON LOD PGD MFC DCR IOC AST SOD RDS FET | 1,415 | 213 | 1,628 | MODE_GOAT |
| 2. GX | 13: TLM CRV EEN SOI EOJ POTD CDIP STON FOTB TAEV GLAS PTDN LODT | 958 | 260 | 1,218 | MODE_MR1 |
| 3. 5D's | 12: TDGS CSOC CRMS RGBT ANPR SOVR ABPF TSHD DREV STBL STOR EXVC | 1,205 | 463 | 1,668 | MODE_MR1 |
| **All** | **39** | **3,578** | **936** | **4,514** | |

Dark Highlander itself is card 4,515, the final reward. The pool holds 136 Fusion, 29 Ritual and 142 Synchro Monsters, and nothing newer.

Where the 936 cards outside boosters come from, by first TCG product:

| Source | Era 1 | Era 2 | Era 3 | How the player gets them (proposed) |
|---|---|---|---|---|
| Starter and Structure Decks | 64 | 50 | 70 | Buy the deck |
| Duel Terminal and Hidden Arsenal | 0 | 1 | 277 | Hidden Arsenal packs |
| Tournament, Champion and Turbo Packs | 69 | 49 | 17 | Tournament packs, won from opponents |
| Duelist, Premium, Gold and other special packs | 32 | 106 | 42 | One special pack per era |
| Promos: games, magazines, films, manga, tins | 46 | 47 | 51 | First-win and milestone rewards |
| World Championship prize cards | 2 | 7 | 6 | Era finals |

How the list was made: every product on TCGplayer (through tcgcsv.com) released before 5 July 2011, matched by name to EDOPro's card database, with old names mapped to current ones. Yugipedia gave the YF01 date and the dates of the late promos. Every name on EDOPro's 2005 Goat list is in it.

Edges of the list:
- Meklord Emperor Wisel (Shonen Jump, August 2011 issue) is out. The issue's sale date is unknown and may fall just before YF01.
- Alector, Sovereign of Birds (Yu-Gi-Oh! R vol. 5) is in, although Yugipedia gives no date for it.
- `first_source` in card-pool.csv is approximate, because some TCGplayer dates are wrong. Check it before relying on it for one card. Dates come from releases.csv instead.

## Road map
Each version is playable. Card counts are cumulative. 0.3 shipped the cards and opponents of 0.4 to 0.6 early, so what is left of them is real play and balance.

| Version | What the player gets | Cards | Done when |
|---|---|---|---|
| **0.1** Two decks | Yugi or Kaiba against the CPU | 87 | Released 29 December 2026 |
| **0.2** Six decks | The other era 1 starter decks: Joey, Pegasus, Yugi Evolution, Kaiba Evolution. A CPU that uses its cards on the right side | 196 | Released 29 December 2026 |
| **0.3** The campaign | Opponent ladder, DP, shop, packs, collection, deck editor, saved progress. LOB to PSV, 8 opponents | 4,515 | Released 30 December 2026, with all three eras and 40 opponents |
| **0.4** Duel Monsters complete | Three checkpoints, each ending in a best-of-three boss with a tournament deck. See 0.4 plan | 1,628 | Released 31 December 2026. Difficulty and rewards are still to be settled by real play |
| **0.5** GX | 13 boosters, GX products, 15 opponents | 2,846 | Released 1 January 2027. Difficulty is still to be settled by real play |
| **0.6** 5D's | 12 boosters, Hidden Arsenal, 15 opponents | 4,514 | Every card in card-pool.csv can be obtained. The CPU uses Synchro Monsters |
| **1.0** Finished game | Dark Highlander as the final reward, balance across all eras, public release | 4,515 | A full playthrough on desktop and on a phone held upright, with the grind target met |

**Possibility for later, not committed (29 December 2026): an Xyz era after 5D's.** Xyz Summoning is not in the game, because the first Xyz Monsters came out in the TCG after the YF01 cut-off, which stays as it is. Adding it would mean moving the cut-off, then building the Xyz controls and teaching the CPU to use them.

What to build, in order:

**0.2** (agreed and released 29 December 2026)

Already done in 0.1: the CPU's battle loops, limits on endless duels, duel records, tests that fail on real problems, and an engine that can freeze without locking the page.

1. **CPU: judge cards by what they do.** The 0.1 CPU knew 34 cards by name, but only 21 of the 79 Spells and Traps in the six decks. It played most of the rest without looking at the board, and chose targets from the engine's prompt text alone.
   - card-roles.mjs works out a role for each card from its script (destroys, raises ATK, draws, takes control and so on) and writes it to data.json. bot.js uses the role to decide when to play the card and whose card to point it at. With the new decks added, the scripts of 148 of the 192 Spells and Traps in data.json name an effect type.
   - A short list of roles set by hand covers the others. The build stops and names any Spell or Trap without a role, so later card batches can't add them unnoticed.
   - Rules for the new decks: Toon World only with a Toon Monster in hand, Megamorph on its own monster only when behind on life points, and Rituals only when the result is stronger than what it Tributes.
   - Test: in a duel where both sides have monsters, the CPU never raises the opponent's ATK or DEF, and never destroys its own card when it could destroy the opponent's.
2. **The four decks.** Add them to `starters`. All 50 cards of each have a 2005 version and a script, and 26 cards are new to data.json, plus the Sheep Tokens..
3. **Deck choice for six decks.** The start screen has colours for two decks, so the text of the others can't be read, and picking the computer's deck assumes there are only two. "See the cards" must also list the Extra Deck, because Joey's has two Fusion Monsters. Show each deck's strength.
4. **Tests.** Several checks in checks.test.mjs pass every starter to one duel, which crashes with more than two. Add a run of every pair of starters to `npm test`. Play Joey (Fusion) and Pegasus (Ritual, Toon) in the screen tests.

Done when every pair of the six decks finishes 100 duels without a problem, the target test above passes, and a person has played one duel with each new deck on a computer and a phone.

Moved out of 0.2:
- **Full-pool test: dropped.** `npm test` already plays random decks from every card in data.json, so it grows with each batch of cards. A test of cards that aren't in the game mostly tests EDOPro's scripts, which are trusted.
- **Rules mode per duel: to 0.5.** `createDuel` already takes `rules`, and every deck before GX uses MODE_GOAT.
- **The engine's own hang: to 0.4**, when Great Dezard joins the game. Until then the page contains it.

Trial on 29 December 2026, with the four decks added to a scratch copy and the 0.1 CPU on both sides. Each deck played 2,000 duels, 400 against each other deck; all 6,000 finished without a problem:

| Deck | Wins |
|---|---|
| Yugi Evolution | 72% |
| Yugi | 56% |
| Kaiba Evolution | 56% |
| Kaiba | 51% |
| Joey | 47% |
| Pegasus | 19% |

In 1,200 more duels, when both sides had a monster to choose, the CPU used Castle Walls and Reinforcements on the opponent's monster every time (130 and 111 times), and equipped Malevolent Nuzzler to it 64 times out of 154. The first two are in both 0.1 decks. With card roles it never does either. The new CPU won 56% of 6,000 duels against the 0.1 CPU with the same deck on both sides, so it plays more sensibly but isn't much stronger.

**0.3**
1. Set the grind target and retune DP, prices and rewards in campaign.js first, because the shop and results screens show them.
2. Build the screens in this order: save and ladder, results and DP, shop and pack opening, collection, deck editor.
3. Measure the difficulty of each opponent against decks a player could own by then.

**0.4 to 0.6, the same steps for each era**
1. Extend build-data.mjs to read set lists for every product in the era, with a rules mode, limit list and card versions per era.
2. Add the boosters in release order, about four at a time, each batch with its opponents. Run `npm test` after each batch; its random duels cover the new cards.
3. Add the era's decks, special packs, rewards and prize cards.
4. Add a build check that every card of the era in card-pool.csv can be obtained. It fails with the names of the missing cards.
5. Teach the CPU the era's mechanics before balancing its opponents.

**1.0**
1. Balance the whole campaign with simulated playthroughs, then a real one.
2. Publish it.

## 0.4 plan

### Already in (shipped with 0.3)
- All 1,628 Duel Monsters cards can be obtained, through the 14 boosters, the special pack and rewards.
- 30 Duel Monsters opponents, ten to a checkpoint (see Nine before each boss).
- The CPU can Fusion Summon and Ritual Summon.

### Checkpoints (decided)
| Checkpoint | Boosters | Opponents | Boss slot (proposed) |
|---|---|---|---|
| 1. 2002 | LOB MRD MRL PSV | 1 to 5 | 5, Ovid |
| 2. 2003 | LON LOD PGD MFC DCR | 6 to 10 | 10, Madame Oriel |
| 3. 2004 to March 2005 | IOC AST SOD RDS FET | 11 to 15 | 15, The Founder, who is also the era boss |

A boss opens once the other opponents of its checkpoint are beaten, and the next checkpoint opens once the boss is. Invasion of Chaos opens after 10 opponents, so it arrives with checkpoint 3.

Before checkpoint 2 ends, a deck that is not a boss's uses only cards from the boosters and starter decks out by its checkpoint (checked by `npm test`). Ash and Ember, Vesper and Professor Cog use Fusion Summons, and Captain Brine a Ritual.

### Boss decks (decided)
All cards in these three lists are in the game.

| Boss | Deck | Cards | Source and how far to trust it |
|---|---|---|---|
| 2002 | Beatdown and flip monsters by "Azn2002", 3rd of about 30, unsanctioned shop tournament, Kirkland, Washington, 14 December 2002 | 45, no Side Deck | [Pojo tournament report](https://www.pojo.com/yu-gi-oh/KillerDecks/2002/Dec2002/yugi-kdr-16/Tournament%20Report%20Dec.%2014%202002%20Kirkland%20Sportscards.htm). The weakest source: no list from a large TCG event of 2002 was found |
| 2003 | Ng Yu Leung, winner of the World Championship, New York, 10 August 2003 | 41 + 15 | [Konami's card database](https://www.db.yugioh-card.com/yugiohdb/member_deck.action?cgid=f0c55c298e3a0a11f765b703bd233848&dno=8&request_locale=en). Official. Played before Magician's Force and Dark Crisis came out |
| 2005 | Patrick Smith, winner of Shonen Jump Championship Columbus, February 2005, 723 players | 39 + 15 | [Yugioh Top Decks](https://yugiohtopdecks.com/deck/3160). A fan archive, and it records one card short. Add Bottomless Trap Hole to make 40 (our choice) |

The Side Decks and swaps for the 2002 boss, and the swaps for the other two, are our own.

A win against a 2002 local list says more about its time than its strength. Another candidate is a list that [won a 24-player shop tournament in November 2002](https://www.pojo.com/yu-gi-oh/KillerDecks/2002/November2002/dg-25/Yu-Gi-Oh%20Tournament%20Report..htm), which plays Black Luster Soldier's Ritual but is loosely written.

- **Limits:** these decks predate the April 2005 list the game first used. Each checkpoint now has its own list (see Ban lists), under which the 2002 and 2003 decks are legal. The third checkpoint uses October 2004, under which every card recorded in the 2005 deck is legal. Mirror Force, which we added as the 40th card, is not.
- **Size:** the build accepts exactly 40 cards. Bosses need 40 to 60.
- **The CPU:** it may not pilot these well. Magical Scientist, Painful Choice and Yata-Garasu depend on planning. Each list is measured with the CPU playing it before the ladder order and rewards are set.

### Best-of-three
To build:
1. A match: the score, two wins to take it, the loser of a game chooses who goes first, and leaving or giving up is confirmed.
2. A side-deck screen between games, swapping one for one.
3. Side Decks for the bosses, with a simple hand-written swap for each. The 2002 list has none, so we write one.
4. DP and first-win rewards paid once for the match.
5. The World Championship cards that win a whole match do so.
6. Wins already saved against these three opponents still count.

The GX and 5D's era bosses (now Jaden (Graduating) and Yusei (Grand Prix)) get matches too. Their Side Decks are written by hand.

### Other work (decided)
- Rebuild the other 17 decks so that each uses only cards out at its checkpoint. Some early ones use Fusion or Ritual Monsters, which no Duel Monsters opponent has today.
- A smarter CPU (built for 0.4; see CPU measurement below).
- Find the cause of the crash seen in 1 of 20,000 random duels.
- A playthrough by the owner, then tune difficulty and rewards, keeping about 300 wins to own every card.

### Measured, 30 December 2026
Every opponent at full skill, with the CPU of 0.3 on both sides. "Starters" is how often the opponent beats an unchanged starter deck (300 duels each); a person should do better than the CPU does.

| Opponent | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 (boss) | 9 to 13 | 14 (boss) | 15 to 19 | 20 (boss) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Beats starters | 40% | 40% | 50% | 71% | 67% | 73% | 70% | 87% | 89 to 94% | 90% | 93 to 97% | 86% |
| Beats the other 19 | 9% | 13% | 18% | 30% | 32% | 33% | 31% | 47% | 51 to 68% | 64% | 68 to 82% | 54% |

The Founder's real deck is weaker in the CPU's hands than some decks before it (The Juggler wins 82% against the others). Measure again with the smarter CPU. Its Magical Scientist can't work, because the record lists no Fusion Deck.

### CPU measurement, 30 December 2026
`node versus.mjs 400` plays the 0.4 CPU against the 0.3 CPU with the same deck on both sides, each shuffle twice with the seats swapped. Over 18,400 duels, one row per starter and opponent deck, the new CPU won 54.5% against the old one at full skill (50% would be no change), and about 65% against it at skill 0.3, where the first opponents were.

Most of the gain is in choosing attacks. Tried and dropped, because they made no difference or lost: other limits on how many cards to Set, other rules for Tribute Summons, attacking Set monsters only with stronger monsters, and Setting every Spell.

### Planning a turn, 30 December 2026
The CPU now tries lines of play before moving in its Main Phase (planner.js). It builds a trial duel from what it can see, with harmless stand-ins for hidden cards and its own deck in no particular order, plays up to 70 lines there out to the end of the turn, and leaves its usual choice only for a line that ends clearly better. This finds orders of Summons, and Synchro lines such as taking a monster with Mind Control to use as material. It does not plan the next turn, and does not choose Synchro materials or Tributes differently.

Negation and protection that last (31 December 2026): the CPU does not use a card that would be negated (bot.js, `negated`). A card on the field is judged by the engine's own status. A card in the hand or Set is judged by the face-up cards named in NEGATES, and by Trap Stun having resolved this turn. It does not attack into Waboku. Negation that depends on the target or on a die roll, such as the Archfiends', is not covered.

Setting during a chain (1 January 2027): the view lists the effects of the chain that are still to happen (`pending`), and the CPU turns down the Set that Dust Tornado or Wild Tornado offers when one of them would destroy every Spell and Trap on its side, judged by the card's text (bot.js, `setIsDoomed`). It also turns it down when its hand has only cards it would not Set in its own turn.

- `node versus.mjs 100`: it won 56.5% of 5,100 duels against the CPU without it, same deck on both sides (55% with Duel Monsters opponents' decks, 60% with GX and 5D's, 52% with starters and bosses).
- Against the other 14 opponents of its era, both sides with the same CPU (560 duels each): Magpie 44% to 49%, Mister Thorne 43% to 50%, Jackdaw 33% to 33%. Jackdaw's weakness is not one of planning a turn.
- Tried and dropped, none measurably different over 1,600 duels each: a larger or smaller margin for leaving the usual choice, 200 lines, more caution against Set cards, a higher value for cards held, ending the phase when that looks best, and leaving Spells to the usual choice.
- In Chromium a Main Phase choice took about 40 ms on average and 250 ms at most. `npm test` takes about twice as long, and plays most of its duels without looking ahead.

### Fixes from a tester's duel, 31 December 2026
A tester reported odd play by Coach Hild. All the damage the CPU took came through monsters it had in Attack Position. The owner asked for the fixes without measuring strength or the bosses, so the figures above are from before them.

- The look-ahead never reached a Battle Phase: its trial duels stood on a first turn, when nobody may attack. They now allow it, the opponent in them uses what its known cards offer, and monsters get the ATK and DEF their Equip Cards give.
- Each attack is tried out before it is declared, and called off if it ends clearly worse than holding back (Cipher Soldier against a Warrior).
- A monster that a face-up monster would run over is not flipped up or switched to attack, is Special Summoned in defense, and counts for much less in a line that leaves it in attack. It may still be summoned in attack to destroy something.
- Amazoness Spellcaster has a role of its own (`swap`).
- Not done then: activating draw cards before the Normal Summon (done later that day, see below).

### Draws and Jackdaw, 31 December 2026
- A Spell that draws or fetches is used while the Normal Summon is still to come, whatever the look ahead prefers. Pot of Duality waits while there is a Special Summon to make.
- Jackdaw's weakness was the CPU's misuse of a few cards, not the list: Sirocco's effect stopped its other monsters attacking, Icarus Attack destroyed its own cards, and Dark Strike Fighter gave up its monsters without finishing the duel. These, Black Rose Dragon, Dark Armed Dragon, Kalut and Compulsory Evacuation Device (which was taken for a draw card) now have roles of their own, and `worthIt` in bot.js says when to use them. Other decks with these cards gain too.
- Jackdaw against the other 29 opponents of its era, both sides with the same CPU (580 duels): 45% before, 64% after.
- `node versus.mjs 20`: the new CPU won 51.2% of 1,920 duels against the one before, same deck on both sides.

### Face-down monsters it has seen, 1 January 2027
The owner reported that the CPU turned Summoned Skull face-down with Book of Moon, summoned a monster with 1400 ATK and didn't attack the Skull's 1200 DEF. It took every face-down monster for an unknown one of about 1400.

- The engine now keeps track of which face-down monsters a player has seen: turned down or moved there while face-up, or shown by an effect. `context.view` still marks them `hidden` and adds `known` (card, ATK and DEF). Shuffling Set cards makes them unknown again.
- bot.js and planner.js fill those in with `recall`. Trial duels use the real card, so its Flip effect counts too.
- The interface doesn't show `known` to the player.
- Not tracked: a monster returned to the hand and Set again, and Spells and Traps.

### Monsters that destroy themselves in defense, 1 January 2027
The owner reported that the CPU turned its own Cloudians to Defense Position, which destroys them. It defended with any monster weaker than the strongest one it faced.

- bot.js (`diesInDefense`) knows these monsters by their card text: seven Cloudians and Berserk Gorilla. They stay in attack, and are Special Summoned in attack, unless their effects are negated.
- Adrian Gecko's deck against the other 29 opponents of its era, one duel each: 25 such changes before, none after. Without looking ahead it won 80 of 232 duels before and 85 after, which is no clear difference.
- Left alone: the CPU may still Set a weak Cloudian face-down, where it is destroyed only once it is attacked or turned face-up in defense.

### Nonsensical moves, 2 January 2027
The owner reported that the CPU still makes nonsensical moves and underplays its decks. No duel record came with it, so the moves were found by reading CPU duels and counting, over 4 duels with every opponent and match deck.

- Attacks: a monster worth nothing by its ATK, such as a Sheep Token, was never attacked, so a few Tokens held off any army.
- Own side: Tribe-Infecting Virus destroyed only itself, Book of Moon turned down the CPU's own monster, Stardust Dragon negated its own Trap Hole, and Scapegoat was used in its own turn, which blocked its Tribute Summons.
- Battle: Reinforcements and Castle Walls were used where they changed nothing. The view now has `battle` (attacker and target), and a card that raises ATK or DEF waits for a battle it turns round. Waboku and the like wait for an attack that would cost something.
- Also: walls such as Giant Soldier of Stone are Set, a Field Spell that helps the other side more is kept, Enemy Controller no longer pays a monster at random, and Lord of D. is Summoned for the Flute.
- Counted before and after: effects that cost only their own side 30 to 10, turns with a winning attack not made 24 to 10.
- `node versus.mjs 20`: the new CPU won 52.1% of 2,100 duels against the one before (55% with the starters).
- Still seen, not done: it plans one turn only, answers at the first chance it gets (Call of the Haunted), and some combo cards are rarely used (the Egyptian God and Sacred Beast monsters, Polymerization).
- Tried and dropped: trying out other cards at each choice while looking ahead (targets, materials, what to fetch; 40 more trial duels a decision). `node versus.mjs 20` gave 50.4% of 2,100 duels against the CPU without it, which is no difference. Earlier, more lines and other margins made none either, so a stronger CPU likely needs to plan past the turn or have a plan for each deck.

### Boss decks' key cards, 2 January 2027
Following the owner's report that the CPU underplays its decks. Each change was measured per boss deck: 400 duels, the deck played by the new CPU and by the one before, same opponents and shuffles.

- Terra Firma gives up a HERO only to get past a monster or to finish the duel: Jaden (Graduating) went from 74.8% to 77.8% (13 duels turned to wins, 1 to losses).
- Slifer can be Summoned (its "?" ATK counted as nothing). It rarely gets 3 Tributes, so no duel changed.
- A Field Spell isn't replaced by another copy of itself.
- Tried and dropped: keeping Solemn Judgment, Solemn Warning and other negating cards for strong targets. Over the six match decks with them it turned 55 duels to wins and 58 to losses.

### Combo cards that could not work, 31 December 2026
All 60 GX and 5D's decks played 30 duels each to see which cards the CPU draws and never uses. The clearest cases were decks without the pieces for their own combos:

- Jaden (Freshman) had no Clayman for Thunder Giant or Rampart Blaster: 2 Clayman replace 2 Bladedge.
- Jaden (Neo-Spacian) could make nothing with Polymerization: the 2 copies are now a Book of Moon and a third Smashing Ground, and Grand Neos (from the Grand Mole already in the deck) joins Aqua Neos in the Extra Deck.
- Jaden (Graduating) could use neither Miracle Fusion nor Super Polymerization: Terra Firma (Ocean and Woodsman) is now the Extra Deck, and the 3 Super Polymerization are removal and protection.
- Against the other 29 opponents of the era, both sides with the same CPU (580 duels each, about 2 points of noise): Jaden (Freshman) 69% to 71%, Jaden (Neo-Spacian) 64% to 72%, Jaden (Graduating) 73% to 72%.
- The CPU no longer uses Hysteric Fairy's effect (two monsters for 1000 life points).
- Tried and dropped: Bonding - H2O in Bastion's deck (40% to 31%).
- Seen and left alone: Kagemaru's three Sacred Beasts and Bastion's Water Dragon have nothing to bring them out.

### Order
1. Matches and side decking.
2. The three boss decks, measured, then the other decks around them.
3. CPU improvements and the crash.
4. Playthrough and balance.

### Full-pool test, 29 December 2026
4,250 random-deck duels between two CPU players, 3,500 under MODE_MR2 and 750 under MODE_MR1, using the modern script of each card. 4,176 finished. Effects of 2,081 different cards ran in the MODE_MR2 duels, about half of the cards that have effects, so the other half is still untested.

- **No broken card scripts in what ran.** The only script error was Red-Eyes Darkness Metal Dragon, because the test skipped the pre-errata folder, where its only script is. build-data.mjs already reads that folder.
- **CPU got stuck in battle (fixed):** it declared an attack, cancelled the cost and declared it again, because it finished a card choice before choosing anything. When a monster was forced to attack, it kept trying to end the phase instead.
- **Duels that never end (fixed, except below):** after 120 questions in one turn the CPU declines everything optional. A duel that reaches 200 turns, or 10,000 engine steps in one turn, ends as a draw. `LIMITS` in engine.js holds the numbers.
- **After those fixes:** 3,548 more duels under MODE_MR1 all finished, apart from the one below.
- **The engine itself can hang (contained):** in 1 of about 3,500 duels under MODE_MR1 the engine never returned from a battle where Great Dezard was on the field. The cause isn't known yet, and it hasn't happened with the 527 cards now in the game. The engine runs in a Web Worker, so the page keeps working: after 5 seconds of silence it offers to end the duel, and the duel record can still be saved.
- **Size:** all 4,514 cards make 8.5 MB of data, 1.4 MB compressed. Loading per era isn't needed.

### Every card's effect, 30 December 2026
`coverage.mjs` plays duels and notes which of each card's script functions run. It counts 4,040 cards with effects: every Spell, Trap and Effect Monster.

- **Random decks (4,250 duels):** 2,023 cards had an activated or triggered effect resolve. Counting passive effects that applied, 2,375 of the 4,040 ran.
- **Duels set up around each remaining card** (about 40,000 more): 4,027 of 4,040 ran, 3,516 of them with an activation.
- **Not reached (13):** Ambulanceroid, Covering Fire, Demise of the Land, Lich Lord, Magidog, Mega Ton Magical Cannon, Nubian Guard, Perfectly Ultimate Great Moth, Photon Generator Unit, Pride of the Weak, Rainbow Gravity, Return Zombie, The Law of the Normal. Each needs a rare position, such as ten Spell Counters.
- **What "ran" means:** the effect was carried out and nothing broke. Nobody checked that it does what its text says.
- **Fixed:** the CPU froze choosing cards that add up (`findSum`); monsters Special Summoned from the Deck had nowhere to click; cards chosen from the other side's Deck were drawn face-down; some choices had no wording.
- **Left in EDOPro's scripts.** These log an error and the duel goes on: Kotodama, Bite Shoes flipped with no target, Wicked-Breaking Flamberge - Baou, The Wicked Avatar with Pyro Clock of Destiny, and Fake Feather copying the 2005 Bottomless Trap Hole, which then does nothing. Fixing them means patching build-data.mjs.
- **Great Dezard** caused no hang in these duels, which doesn't show the cause is gone.

## 0.5 and 0.6 plan (approved, 30 December 2026)
GX and 5D's get what Duel Monsters gets in 0.4. The owner approved the boss decks, the ban lists and 15 opponents an era. Their cards, 25 boosters and 30 opponents each are already in the game, released in 0.4 (nine before each boss replaced the 15 an era).

### Checkpoints
Booster dates are North American, from [Yu-Gi-Oh! Card Guide](https://www.yugiohcardguide.com/yugioh-sets-by-date.html). Its date for Shadow of Infinity looks wrong; that set stays in GX checkpoint 1, as its place in the set order says.

| Version | Checkpoint | Boosters | Released | Boss deck | Ban list then |
|---|---|---|---|---|---|
| 0.5 GX | 1 | TLM CRV EEN SOI EOJ | June 2005 to May 2006 | Dario Longo, World Champion, August 2006 | April 2006 |
| 0.5 GX | 2 | POTD CDIP STON FOTB TAEV | August 2006 to August 2007 | Andres Toro, World Champion, August 2007 | June 2007 |
| 0.5 GX | 3, era boss | GLAS PTDN LODT | November 2007 to May 2008 | Kazuki Mutsuoka, World Champion, August 2008 | May 2008 |
| 0.6 5D's | 1 | TDGS CSOC CRMS RGBT | September 2008 to May 2009 | Benjamin Tan, World Champion, August 2009 | March 2009 |
| 0.6 5D's | 2 | ANPR SOVR ABPF TSHD | September 2009 to May 2010 | Jeff Jones, winner of SJC Edison, April 2010 | March 2010 |
| 0.6 5D's | 3, era boss | DREV STBL STOR EXVC | August 2010 to May 2011 | Elijah Gersten, 5th to 8th at YCS Charlotte 2011 | March 2011 |

| Boss deck | Main, Extra, Side | Source and how far to trust it |
|---|---|---|
| 2006 Chaos | 40, 13, 15 | [Road of the King](https://roadoftheking.wordpress.com/2006/08/08/yu-gi-oh-world-championship-2006/), a fan blog. [OTK-Expert](https://otk-expert.com/yugioh/decks/world-championship-2006/) has a list of the same shape, uploaded by a user |
| 2007 Monarch | 40, 0, 15 | [Konami's card database](https://www.db.yugioh-card.com/yugiohdb/member_deck.action?cgid=f0c55c298e3a0a11f765b703bd233848&dno=28&request_locale=en). Official |
| 2008 Gladiator Beast | 41, 7, 15 | [Konami's card database](https://www.db.yugioh-card.com/yugiohdb/member_deck.action?cgid=6658315e2c5601caf90cd7ae30f8f679&dno=11&request_locale=en). Official |
| 2009 Blackwing | 40, 15, 15 | [Konami's card database](https://www.db.yugioh-card.com/yugiohdb/member_deck.action?cgid=f0c55c298e3a0a11f765b703bd233848&dno=32&request_locale=en). Official |
| 2010 Quickdraw Plant | 40, 15, 15 | [YGOPRODeck](https://ygoprodeck.com/deck/quickdraw-dandywarrior-718272), a fan archive |
| 2011 Gravekeeper's | 40, 13, 15 | Elijah Gersten, 5th to 8th at YCS Charlotte 2011: [Konami's coverage](https://yugiohblog.konami.com/2011/ycs/top-32-decklists-from-ycs-charlotte/), with the placing from [Yugioh Top Decks](https://yugiohtopdecks.com/tournament/2011+YCS+Charlotte) |

The 2010 World Champion's deck is left out: it was a Frog deck that wins on its first turn, which is no fun to face.

The lists are in the game. Two Fusion Monsters of the 2006 list are left out because they are not. Each was measured with the CPU playing it, because the CPU then didn't plan past its next move. A boss that plays weaker than the opponents before it gets another list of its time.

### Measured, 30 December 2026
The CPU on both sides, 40 duels for each pair of opponents of an era and 30 against each starter. "Field" is how often the opponent beats the rest of its era. The bosses:

| Boss | Ovid | Madame Oriel | The Founder | Magpie | Chairman Ashby | The Headmaster | Jackdaw | Mister Thorne | The Night Printer |
|---|---|---|---|---|---|---|---|---|---|
| Field | 46% | 63% | 58% | 44% | 76% | 58% | 34% | 42% | 58% |
| Beats starters | 90% | 89% | 88% | 71% | 92% | 92% | 73% | 77% | 93% |

The Night Printer first played Sean Coovert's Six Samurai deck, which won 18% and 57%, so it was swapped. Jackdaw (Blackwing) is the weakest of its checkpoint, and Magpie and Mister Thorne are behind some decks before them; they keep their approved lists until the owner says otherwise.

### Ban lists (decided, built)
| Checkpoint | Duel Monsters | GX | 5D's |
|---|---|---|---|
| 1 | December 2002 | April 2006 | March 2009 |
| 2 | July 2003 | June 2007 | March 2010 |
| 3 | October 2004 | May 2008 | March 2011 |

- A duel uses the list of the opponent's checkpoint, for both sides. The opponent screen names it for each checkpoint and says which cards to take out. Deck construction checks the deck against the next duel's list, or any other reached. The Side Deck counts.
- `npm run data` stops if any opponent's deck breaks its list, a boss's match deck and Side Deck included. Seven bosses' own decks broke theirs until 1 January 2027 and had those cards swapped for legal ones. Measured before and after with the CPU on both sides and without its look ahead, 180 duels against the other nine of the checkpoint: Yugi (Pharaoh) 69% to 63%, Jaden 81% to 79%, 69% to 65% and 79% to 78%, Yusei 74% to 76%, 74% to 73% and 71% to 74%.
- The lists are in banlists.mjs, each with its Yugipedia page.
- Starter decks are legal at the start and lose cards later (Dark Hole, Change of Heart and Monster Reborn among them).
- Free Duel applies no list (proposed).
- Several decks (30 December 2026): the player keeps up to 20 named decks, which share the collection. Each has its own ban list, or follows the next opponent's, and Deck Construction checks it against that list. Claude's reading of the request, for the owner to change: the list given to a deck doesn't change which list a duel uses, and the player picks which deck duels. The save keeps `decks` and `active`; a save with one `deck` is read as "Deck 1". Clicking a deck's name, in the list or above the editor, renames it; the Rename button stays (the owner asked for the click, 30 December 2026).

### Opponents
15 an era, 5 a checkpoint. The fifth of a checkpoint is its boss. GX and 5D's get 5 new ones each; The Headmaster and The Night Printer stay the era bosses with new decks. Other decks use only cards out by their checkpoint, and every one is competent.

Duel Monsters has 20 today. Reading "5 a checkpoint" as covering all three eras cuts it to 15, keeping its three bosses (Claude's reading; the owner can correct it). Saves must keep working.

In the data, each opponent has `era` (1 to 3) and `checkpoint` (1 to 3).

### Order
1. Ban lists.
2. GX: the three boss decks, measured, then the other 12, then booster unlocks and rewards.
3. 5D's, the same way.
4. A playthrough of each by the owner, keeping about 300 wins to own every card.

### Nine before each boss (built, 31 December 2026)
- The five added to each checkpoint are marked `added` in campaign-data.mjs. They open three at a time with the other four, and the boss after all nine.
- Their themes borrow from the World Championship games on GBA and DS ([2004 opponents](https://yugipedia.com/wiki/Yu-Gi-Oh!_World_Championship_Tournament_2004_Opponents)); the decks are our own, because many of the games' decks are too weak or break the limits.
- Each was measured with the CPU against the six starters, and ordered among the four by the result. Real play has not tested them.
- Pack counts doubled. A save of version 1 keeps what it had open (`keep` in campaign.js).
- A beaten boss counts its checkpoint as passed. An added opponent in a checkpoint whose boss was already reached doesn't count as the next one.

### 5D's measured again, 2 January 2027
7,200 duels with today's CPU on both sides, 20 for each pair of opponents of a checkpoint and for each against the six starters, with no problems reported. "Field" is how often an opponent beats the other nine.

| Checkpoint | Field, in ladder order | Boss (single, match deck) |
|---|---|---|
| 1 | Leo 21, Stephanie 41, Trudge 53, Jack 41, Akiza 53, Ran 39, Yanagi 51, Misaki 62, Sayer 68 | 72%, 67% |
| 2 | Greiger 29, Carly 27, Kalin 46, Rex Goodwin 56, Crow 72, Misty 63, Roman 36, Luna 24, Martha 78 | 69%, 62% |
| 3 | Andre 16, Mina 33, Lester 53, Halldor 43, Brodor 53, Primo 52, Sherry 67, Jean 49, Jakob 66 | 68%, 67% |

- Checkpoint 2 was out of order (Luna and Roman were among the weakest but opened last). The owner had it reordered by this measurement, 2 January 2027: Luna, Carly, Greiger, Roman, Kalin, Rex Goodwin, Misty, Crow, Martha. A save partway through that checkpoint may find an opponent locked again until the ones now before them are beaten; the owner accepted that.
- Martha beats the field more often than Yusei (Dark Signer) does.
- Jack never summoned Red Dragon Archfiend with the single-duel deck.
- The Synchro Monsters that nothing could summon were removed from the Extra Decks on the same day, after the measurement. A test now checks for them.

## Status
| # | Workstream | State | Next step |
|---|---|---|---|
| A | Engine and rules | Working for all 4,515 cards. The hangs seen in random duels all came from Last Turn used during a Battle Phase, so our copy of the card can't be used then. The crash seen in 1 random duel in 20,000 was two copy cards asking each other without end (Double Spell with Double Spell, Trap of Darkness with Fake Feather), which overflowed the engine's 64 KB stack; our copies can't do that. 40,000 random duels then ran with no crash | None |
| B | CPU player | Working at one strength, full skill, for every opponent. Judges cards by role, plans attacks, and tries out lines of play before moving in its Main Phase | Looks ahead within a turn (planner.js), not to the next one. Check roles of cards that opponent decks use |
| C | Campaign logic | Working: saves, packs, special packs, unlocks, rewards, shop, deck checks | Balance with real play (see Risks) |
| D | Content, era 1 | Cards and campaign in: 14 boosters, 6 starters, 30 opponents in three checkpoints | The owner plays it through |
| E | Interface | Deck choice, duel, result and the campaign screens (opponents, shop, collection, deck editor, save files) | The owner plays it through |
| F | Content, eras 2 and 3 | Cards and campaign in: 13 GX and 12 5D's boosters, a special pack each, 30 opponents each in three checkpoints | Play them through |

Order: follow the road map above. B and D can run beside E.

## Workstream briefs
Each can be a separate chat in this project. Start it with: "Read PLAN.md and README.md, then take workstream X."

**E. Interface** (ui.js, menu-ui.js, duel-ui.js, motion.js, icons.js, card-ui.js, index.html, style.css)
- Built: starter choice, duel, result. Still to build: opponent ladder, shop, pack opening, collection, deck editor.
- Duel: `hostDuel` in duel-host.js runs `createDuel` and the CPU player in a Web Worker. The human's `ask` returns a promise that settles on a click. Use `context.view` for drawing; never query the engine for hidden cards.
- A chosen card's buttons (`placeNear()` in duel-ui.js) sit above an opponent's card and below your own. Where the line over the computer's hand is in the way, as for the opponent's Spells and Traps, they go below the card instead.
- Dragging gives the same answers as clicking. `dropsFor()` in duel-ui.js says where a card can go, and `planned()` answers the engine's follow-up questions (zone, Tribute, target) from where it was dropped.
- In a computer window shorter than 500px the computer's hand is cut to a strip, so the board and your hand fit without scrolling. Below 900px wide, or that short, card details are a panel opened by a tap. The log is in the menu on windows narrower than 1180 pixels.
- Where a viewer blocks workers, duel-host.js runs the engine on the page instead, without protection against a freeze. Where WebAssembly is blocked too, the result screen says to open the game in a browser.
- Animations live in motion.js: `onEvents` in duel-ui.js names a cue, and `RECIPES` says how it looks. Add one there; life points already have cues without a recipe.
- Reuse `automatic()` from bot.js for zone choice and sorting. Prompts needing real UI: idle, battle, chain, card, tribute, sum, unselect, yes/no, option, position, declare Type, declare card name.
- Do not prompt on every possible chain: pass silently when `spe_count` is 0 and the choice is not forced. A setting turns every prompt on.
- Effects that have to be used (the owner, 1 January 2027): used without asking when there is nothing to chain. `dueEffect()` in bot.js decides. Claude's reading, for the owner to change: the player is still asked when two different effects have to be used, because their order can matter, or when another card answers what happened.
- Engine prompts and events name every card, hidden ones included. duel-ui.js passes them through `visible()`; keep doing that for anything new.
- Must work on a phone held upright, by keyboard, and with card images blocked.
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
- **Ladder order:** opponents are ordered by how often each beats the others with the CPU playing both sides (Duel Monsters: see 0.4 plan), 26% to 80% in GX and 32% to 77% in 5D's. That says nothing about how hard they are against a player's deck.
- **Rewards (the owner, 31 December 2026):** flat by era. A win over an opponent who isn't a boss pays 700 DP in Duel Monsters, 1,000 in GX and 1,300 in 5D's, the first time and after. A boss pays 3,000 for the first win and the era's amount after, and a won match twice that amount on top, with 10 more cards (the owner, 2 January 2027). A loss pays 100. A new campaign starts with 400 DP, the price of a starter deck. Bosses don't get steadily harder from one year to the next, so later ones don't pay more (measured with the CPU on both sides). The numbers were chosen for nine opponents before each boss, where a simulation reaches about 300 wins to own every card. `npm test` plays the economy through without duels, counting every duel as won.
- **Cards outside boosters (29 December 2026, a working assumption):** of the Duel Monsters cards, 159 are in no booster or starter deck the game sells. Every win gives one tournament card (69). A first win over an opponent also gives 2 promo cards (46), so 3 cards in all, and beating the era's last opponent gives the rest and the 2 prize cards. The result screen groups the won cards and says why the chapter's prize came (the owner, 2 January 2027, after a tester took it for the best-of-three bonus). When the promos or tournament cards run out, a first win is topped up to 3 with any card of that era the player lacks, except the prize cards (the owner, 1 January 2027, after a tester won only 2); the simulation then owns every card after 310 wins. A special pack of 3 cards you lack, for 100 DP after 4 opponents, holds the cards no pack or deck sells (19). This replaces buying whole decks and tournament packs from the table above. None of these can be bought singly. GX and 5D's work the same way: each opponent hands out their own era's cards, each era has its own special pack (27 and 71 cards), and its last opponent gives its prize cards. Dark Highlander comes from the last opponent of all. The result screen calls these cards random unowned ones and badges each with the cheapest rarity it was printed in; a card with none on record (a few prize cards and Slifer) is badged Secret Rare.
- **GX and 5D's in the campaign (29 December 2026, a working assumption):** an era opens when every opponent before it is beaten. Its boosters open two or three at a time, as in Duel Monsters. A GX or 5D's starter deck can't be chosen to start a campaign (the shop sells them); a player carries their deck on. The 40 decks were written by hand and have not been played by a person. Filling the 5D's special pack alone takes about 2,400 DP.
- **Difficulty:** a simulated player with simple deck building, played by the CPU, got through 20 to 36 of the 40 opponents there then were in 500 duels and won fewer than 1 in 10. A person builds and plays better than that, so how hard the ladder is can only be settled by real play.
- **CPU quality:** hundreds of era 2 and 3 cards only work in combos. The CPU is the part of the road map most likely to take longer than planned.
- **Difficulty curve:** it now comes from the deck lists alone. The first opponents beat an unchanged starter about 40% of the time (measured with the CPU); real play decides whether that is right.
- **Card wording by era:** default scripts use modern errata. Only some cards have period versions (about 190 Goat, 69 Pre-Errata overall), so eras 2 and 3 will not be perfectly period-accurate.
- **Rights:** the project is unofficial and uses Konami's names, art and text. Free and open source does not remove that risk.
- **Windows app** (the owner asked for one that updates itself, and named its window YGO Classic, 1 January 2027): the same page in Electron, in `windows/`. Claude's choices, for the owner to change: the whole app is called YGO Classic (installer, Start menu, window) while the game's own title stays Last Draw; it follows `main` as the site does, not the numbered releases; updates download during play and are installed on closing, so a duel is never interrupted. The installer isn't signed, so Windows warns when it is first run; signing needs a paid certificate. The save's address and folder (main.js) must never change, or players lose their progress.
- **Hosting:** GitHub Pages at https://c-crescent.github.io/duel-campaign/. `.github/workflows/pages.yml` builds and publishes every push to `main`. It tests first, unless a pull request's checks already passed on exactly the same files, which is the case when `main` hadn't changed since they ran (31 December 2026). Here and on pull requests the tests are split over machines that run side by side (the checks, the test duels in three parts, the screen tests in two, which also run several at a time), so the wait is as long as the slowest part. In the test duels the CPU looks ahead mostly against bosses. The site is public. data.json is committed, so builds don't download card sources and card versions stay fixed until someone runs `npm run data`.
- The grind target is about 300 wins (30 December 2026). The other assumptions above stand unless the owner changes them.
