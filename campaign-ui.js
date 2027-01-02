// The campaign's screens: opponents, shop, collection and deck editor. Their rules are in campaign.js.
import * as C from "./campaign.js";
import { deckChoice, deckEditor, deckShelf } from "./deck-ui.js";
import { NAME, button, cardFace, portrait, cardList, cardNumbers, cardTags, cardText, confirmDialog, deckFacts, deckName, dialog, dropdown, h, isMonster, lookButton, prestigeBadge, productArt, rightClick, showBanList, tabBar } from "./card-ui.js";

const SAVE_KEY = "ygo-campaign-save", LOST_KEY = "ygo-campaign-save-unreadable";
// Turns on infinite DP in the settings, for debugging. Anyone can read it here, so it only prevents accidents.
const DEBUG_PASSWORD = "dz2077";

// `shell` is what ui.js lends: the data, the page's root, how to leave, and `duel(you, cpu, options)`, which plays one
// duel and resolves to its result, together with a button that saves the duel's record.
export function campaign(shell) {
  const { data, root } = shell;
  let save = null, stored = true;

  const remember = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); stored = true; } catch { stored = false; } };
  const load = () => {
    let text = null;
    try { text = localStorage.getItem(SAVE_KEY); } catch { stored = false; }
    if (!text) return;
    // A save this version can't read is set aside, never written over: a new campaign would otherwise replace it.
    try { save = C.parseSave(data, text); } catch {
      save = null;
      try { localStorage.setItem(LOST_KEY, text); } catch { stored = false; }
    }
  };
  // Turns copies past the third into DP and keeps the result at once, so it happens only once.
  const convert = () => {
    const turned = C.convertExtras(data, save);
    if (turned.count) remember();
    return turned;
  };
  // Says what was turned, in words.
  const convertedText = ({ count, dp, cards }) => `You keep ${C.KEEP} copies of a card. ${count === 1 ? "1 extra copy was" : `${count.toLocaleString("en")} extra copies were`} turned into ${dpText(dp)}: ${
    cards.map(({ id, copies }) => `${data.cards[id].name}${copies > 1 ? ` ×${copies}` : ""}`).join(", ")}.`;
  // In a dialog, where no screen of new cards is there to say it on.
  function announce(turned) {
    if (!turned.count) return;
    const ok = button("OK", () => d.close(), "main");
    const d = dialog("Extra copies turned into DP", h("p.converted", { tabindex: 0 }, convertedText(turned)), h("div.buttons", {}, ok));
    ok.focus();
  }

  const nameOfStarter = (set) => set.replace("Starter Deck: ", "");
  const dpText = (n) => `${n.toLocaleString("en")} DP`;
  const purse = () => (save.infinite ? "∞ DP" : dpText(save.dp));
  const last = () => data.opponents.at(-1);

  // ---- Shared pieces ---------------------------------------------------------------------------
  const TABS = [["duel", "Duel", () => opponents()], ["deck", "Deck Construction", () => decks()], ["shop", "Shop", () => shop()], ["collection", "Collection", () => collection()]];
  // The campaign's menu, with `panel` slid in beside it. Before a deck is chosen, only the way out works.
  function menu(panel = null) {
    shell.show({ mode: "Campaign", back: shell.leave, panel,
      status: save ? h("p.purse", {}, prestigeBadge(C.prestigeOf(save)), h("b", { id: "dp" }, purse()), h("span", {}, `${C.beaten(data, save)} of ${data.opponents.length} beaten`)) : null,
      items: TABS.map(([key, label, go]) => [key, label, go, !save]) });
  }
  const warning = () => (stored ? null : h("p.warn", { role: "alert" }, "This browser won't keep your progress. Download your save from Settings before you leave."));
  function page(key, title, ...body) {
    menu({ key, title, close: () => menu(), body: [
      warning(), ...body] });
  }
  // A card to look at, with whatever can be done with it.
  function read(box, id, ...actions) {
    const c = data.cards[id];
    box.replaceChildren(h("div.picture", {}, cardFace(c)), h("div.words", {},
      h("h3", {}, c.name), cardTags(data, c), cardNumbers(c),
      cardText(c, { tabindex: 0 }), h("div.buttons", {}, ...actions)));
  }
  // A number as the note is how many copies there are: it goes on the card as a badge, to save the line under it.
  // `limit` marks a card that the ban list on show forbids or limits.
  const tile = (id, note, onclick, cls = "", limit = 3, right = null) => {
    const copies = typeof note === "number" ? note : null, said = copies !== null ? `${copies} ${copies === 1 ? "copy" : "copies"}` : note;
    const listed = limit < 3 ? (limit ? `limited to ${limit}` : "forbidden") : null;
    return h("li", { class: cls },
      h("button.card", { type: "button", "data-card": id, "aria-label": [data.cards[id].name, said || (cls === "missing" && "missing"), listed].filter(Boolean).join(", "), onclick, oncontextmenu: right && rightClick(right) },
        cardFace(data.cards[id]), copies !== null ? h("span.copies", {}, `${copies}`) : null,
        listed ? h("span.banned", { title: listed[0].toUpperCase() + listed.slice(1), "aria-hidden": "true" }, limit ? `${limit}` : "✕") : null),
      copies !== null ? null : note ? h("span.note", {}, note) : null);
  };
  // A card out of a pack says everything on the card itself: copies bottom left, rarity bottom right,
  // and a sparkle if the player didn't have it before.
  const RARITY = { common: "C", rare: "R", super: "SR", ultra: "UR", secret: "ScR" };
  const badge = (tier) => h("span.rarity", { class: tier, title: C.TIERS[tier].label, "aria-hidden": "true" }, h("b", {}, RARITY[tier]));
  // A card won in a duel: its rarity on the card, and its name under it.
  const prize = (id, tier = C.wonTier(data, id)) => h("li", {}, h("span.card", { role: "img", "aria-label": `${data.cards[id].name}, ${C.TIERS[tier].label}` }, cardFace(data.cards[id]), badge(tier)),
    h("span.note", { "aria-hidden": "true" }, data.cards[id].name));
  const pulled = ({ id, tier, isNew, copies }, onclick) => h("li", { class: isNew ? "new" : "" },
    h("button.card", { type: "button", "data-card": id, onclick,
      "aria-label": [data.cards[id].name, tier && C.TIERS[tier].label, isNew && "new", copies > 1 && `${copies} copies`].filter(Boolean).join(", ") },
      cardFace(data.cards[id]),
      copies > 1 ? h("span.copies", {}, `${copies}`) : null,
      tier ? badge(tier) : null,
      isNew ? h("span.sparkle", { "aria-hidden": "true" }, h("i"), h("i"), h("i")) : null));
  const order = (a, b) => {
    const x = data.cards[a], y = data.cards[b], kind = (c) => (c.type & 1 ? (C.isExtra(data, c.id) ? 3 : 0) : c.type & 2 ? 1 : 2);
    return kind(x) - kind(y) || y.atk - x.atk || x.name.localeCompare(y.name);
  };

  const lent = { data, read, tile, order, warning, page, sound: (name) => shell.sound(name), remember: () => remember(), save: () => save, show: (panel) => menu(panel) };
  const editor = deckEditor({ ...lent, leave: () => decks() });
  const decks = deckShelf({ ...lent, edit: (i) => editor(i) });
  // The card on the front of our own pack and box designs: the set's strongest monster of its highest rarity.
  const coverOf = (set) => {
    const top = (rarity) => ["common", "rare", "super", "ultra"].indexOf(C.tierOf(rarity ?? "Common").replace("secret", "ultra"));
    return data.sets[set].filter((c) => isMonster(data.cards[c.id]))
      .sort((a, b) => top(b.rarity) - top(a.rarity) || data.cards[b.id].atk - data.cards[a.id].atk)[0].id;
  };

  // What the glass beside a pack or deck in the shop opens: its cards, marked with what the player has.
  const marks = (ids) => {
    const all = [...new Set(ids)], have = all.filter((id) => save.owned[id]).length;
    return { note: `You have ${have} of ${all.length}${have < all.length ? ". The cards you don't have are dimmed." : "."}`, owned: (id) => save.owned[id] ?? 0 };
  };
  // A booster's cards go by rarity, rarest first. A card with two rarities in a set is under the higher one.
  function showPack(pack) {
    const rank = Object.keys(C.TIERS), best = new Map();
    for (const c of data.sets[pack.set]) {
      const tier = C.tierOf(c.rarity);
      if (!best.has(c.id) || rank.indexOf(tier) > rank.indexOf(best.get(c.id))) best.set(c.id, tier);
    }
    const groups = [...rank].reverse().map((tier) => [C.TIERS[tier].label, [...best].filter(([, t]) => t === tier).map(([id]) => data.cards[id])]);
    cardList(data, pack.set, groups.filter(([, cards]) => cards.length), undefined, marks(best.keys()));
  }
  // A special pack's cards have no rarity.
  const showSpecial = (era) => {
    const ids = data.extras[era].special;
    cardList(data, special(era).set, [["Cards", ids.map((id) => data.cards[id])]], undefined, marks(ids));
  };

  // ---- A new game ------------------------------------------------------------------------------
  let kind = "starters"; // the tab of decks on show
  function newGame() {
    const offer = (set, name, strength) => h("li", {}, productArt(data, set, coverOf(set), "box"), deckName(name, () => shell.showCards(set)), h("p", {}, deckFacts(data, C.activeDeck(C.newSave(data, set)))),
      strength ? h("p", {}, "Strength: ", h("b", {}, strength)) : null,
      h("button.act.main.choose", { type: "button", "aria-label": `Choose ${name}`, onclick: () => { save = C.newSave(data, set); remember(); opponents(); } }, "Choose"));
    const decks = kind === "starters" ? data.starters.map((set) => [set, nameOfStarter(set)])
      : data.openingStructures.map((set) => [set, data.structures.find((d) => d.set === set).title]);
    menu({ key: "new", title: "Choose the deck you start with", close: shell.leave, body: [
      unreadable() ? h("p.warn", { role: "alert" }, "This version of the game can't read your saved campaign. It has been set aside. ",
        h("button.plain", { type: "button", onclick: () => download(unreadable()) }, "Download it")) : null,
      h("p.lead", {}, `It is yours to keep. Beat opponents to earn DP, open packs, and work your way to ${last().name}.`),
      tabBar("Kind of deck", [["starters", "Starter decks"], ["structures", "Structure decks"]], kind,
        (key) => { kind = key; newGame(); document.getElementById(`tab-${key}`).focus({ preventScroll: true }); }),
      h("ul.list.offers", { "data-list": `new-${kind}` }, decks.map(([set, name]) => offer(set, name, data.strengths[set]))),
      h("div.buttons", {}, button("Load a save file", () => importSave(opponents)))] });
  }

  // ---- Opponents -------------------------------------------------------------------------------
  // The era tab last looked at, on each screen. Until one is picked, the screen chooses.
  const picked = { duel: null, shop: null };
  const eraTabs = (screen, current, redraw, more = []) => tabBar("Era", [...Object.entries(C.ERAS).map(([era, name]) => [`era-${era}`, name]), ...more], current,
    (key) => { picked[screen] = key; redraw(); document.getElementById(`tab-${key}`).focus({ preventScroll: true }); });
  const before = (era) => data.opponents.filter((o) => o.era < era);
  const openEras = () => Object.keys(C.ERAS).map(Number).filter((era) => C.eraOpen(data, save, era));

  function opponents() {
    const problems = C.deckProblems(data, save);
    // Start where the next opponent to beat is.
    const tab = picked.duel ?? `era-${C.nextOpponent(data, save)?.era ?? last().era}`;
    const era = +tab.slice(4), list = data.opponents.filter((o) => o.era === era);
    page("duel", "Choose an opponent",
      // With more than one deck, the player picks here which one duels.
      save.decks.length > 1 ? h("div.duel-deck", {}, h("span", { "aria-hidden": "true" }, "Your deck"), deckChoice(save, "duel-deck", (i) => {
        save.active = i; remember(); opponents(); document.getElementById("duel-deck").focus({ preventScroll: true });
      })) : null,
      problems.length ? h("p.warn", { role: "alert" }, "Your deck can't duel yet. ", h("button.plain", { type: "button", onclick: () => editor() }, "Fix it in the deck editor")) : null,
      prestigeSection(),
      eraTabs("duel", tab, opponents),
      C.eraOpen(data, save, era) ? null : h("p.quiet", {}, `Beat ${before(era).at(-1).name} to duel these ${list.length} opponents.`),
      ladder(era, list, problems));
    // A list too tall for the window opens at the checkpoint of the next opponent to beat.
    const shown = document.querySelector(".ladder"), next = shown?.querySelector(".next");
    if (next && !shown.scrollTop) shown.scrollTop = next.offsetTop - shown.firstChild.offsetTop;
  }
  // The player's prestige level, and the way to the next one once everyone is beaten.
  function prestigeSection() {
    const level = C.prestigeOf(save), ready = C.canPrestige(data, save), finished = save.wins[last().id];
    if (!level && !finished && !ready) return null;
    const bonus = (n) => `${n * C.PRESTIGE_PERCENT}% more DP`;
    return h("section.prestige-panel", { "aria-label": "Prestige" },
      level ? h("p", {}, prestigeBadge(level), ` Prestige ${level}. Duels pay ${bonus(level)}.`) : null,
      ready ? [h("p.why", {}, `You have beaten all ${data.opponents.length} opponents. Prestige to start over with your cards, and duels will pay ${bonus(level + 1)}.`),
        h("button.act.main", { type: "button", onclick: askPrestige }, "Prestige")]
        : finished ? h("p", {}, `You beat ${last().name} and finished the campaign. Packs and rematches stay open. Beat all ${data.opponents.length} opponents to prestige.`) : null);
  }
  function askPrestige() {
    const next = C.prestigeOf(save) + 1;
    confirmDialog({ title: `Prestige to level ${next}?`, yes: "Prestige", no: "Not yet", cls: "danger",
      text: `Your wins are cleared, so opponents, packs and decks lock again. You keep your cards, decks and DP, and duels pay ${next * C.PRESTIGE_PERCENT}% more DP than at the start. This can't be undone.`,
      act: () => {
        if (!C.prestige(data, save)) return;
        picked.duel = picked.shop = null;
        remember(); opponents();
      } });
  }
  // The years of each era's checkpoints.
  const YEARS = { 1: ["2002", "2003", "2004–05"], 2: ["2005–06", "2006–07", "2007–08"], 3: ["2008–09", "2009–10", "2010–11"] };
  // A row for each checkpoint of an era, with its boss last. Data that names no checkpoint has one end at each boss.
  function checkpoints(list) {
    const rows = new Map();
    let at = 1;
    for (const o of list) {
      const key = o.checkpoint ?? at;
      rows.set(key, [...(rows.get(key) ?? []), o]);
      if (o.bestOf) at++;
    }
    return [...rows];
  }
  function ladder(era, list, problems) {
    const rows = checkpoints(list), current = C.nextOpponent(data, save);
    return h("div.list.ladder", { "data-list": `duel-${era}` }, rows.map(([key, row]) => h("section", { class: row.includes(current) ? "next" : "" },
      h("div.checkpoint-head", {}, h("h2", {}, YEARS[era][key - 1]), listHeading(row)),
      h("ul", {}, row.map((o) => offerDuel(o, problems))))));
  }
  // A checkpoint has one ban list, so its heading names it, with what the player's deck would have to lose for it.
  function listHeading(row) {
    const list = C.listOf(data, row[0]), breaks = C.listBreaks(data, list, C.activeDeck(save));
    const open = row.some((o) => C.opponentOpen(data, save, o));
    return [h("p.quiet", {}, h("button.plain", { type: "button", title: "See the cards on this list", onclick: () => showBanList(data, list) }, `${list.name} ban list`)),
      open && breaks.length ? h("p.warn", {}, `Take out ${breaks.map((b) => `${b.remove} ${data.cards[b.id].name}`).join(", ")} `,
        h("button.plain", { type: "button", "aria-label": `Fix your deck for the ${list.name} ban list`, onclick: () => editor(save.active, list) }, "Fix your deck")) : null];
  }
  // An opponent's deck as a single duel plays it. A boss whose match uses another deck offers that one too, and a
  // boss with a Side Deck shows it beside the deck it belongs to.
  function showOpponent(o, match = false) {
    const own = !o.match || JSON.stringify(o.match.deck) === JSON.stringify(o.deck), deck = match ? o.match.deck : o.deck;
    const { main, extra } = deck, cards = (ids) => ids.map((id) => data.cards[id]);
    const kinds = [["Monsters", 1], ["Spells", 2], ["Traps", 4]].map(([label, bit]) => [label, cards(main).filter((c) => c.type & bit)]);
    const piles = [["Extra Deck", cards(extra)], ["Side Deck", cards(match || own ? o.match?.side ?? [] : [])]].filter(([, pile]) => pile.length);
    const other = own ? undefined : (close) => [button(match ? "Single duel deck" : "Match deck", () => { close(); showOpponent(o, !match); }), button("Close", close, "main")];
    cardList(data, `${o.name}'s ${match ? "match deck" : "deck"}`, [...kinds, ...piles], other, { note: deckFacts(data, deck) });
  }
  function offerDuel(o, problems) {
    const open = C.opponentOpen(data, save, o), wins = save.wins[o.id] ?? 0;
    const banned = C.listBreaks(data, C.listOf(data, o), C.activeDeck(save)).length > 0;
    return h("li.opponent", { class: [!open && "locked", wins && "won", o.bestOf && "boss"].filter(Boolean).join(" "), "data-opponent": o.id },
      // The glass floats beside the name, so a long name wraps round it.
      h("div.who", {}, open ? lookButton(`${o.name}'s deck`, () => showOpponent(o)) : null, h("h3", {}, o.name)),
      o.bestOf ? h("p.match", {}, open ? `Boss. Best of ${o.bestOf}: +${dpText(C.duelDp(save, C.MATCH_BONUS * o.repeat))}, ${C.MATCH_CARDS} cards` : "Boss") : null,
      portrait(data.cards[o.face], o.portrait), h("p.place", {}, o.place),
      open ? [h("p.pay", {}, wins ? `✓ Beaten. ${dpText(C.duelDp(save, o.repeat))}` : `First win ${dpText(C.duelDp(save, o.first))}`),
        h("div.duels", {},
          h("button.act.main", { type: "button", disabled: problems.length > 0 || banned, "aria-label": `Duel ${o.name}`, onclick: () => fight(o) }, "Duel"),
          o.bestOf ? h("button.act", { type: "button", disabled: problems.length > 0 || banned, "aria-label": `Best of ${o.bestOf} against ${o.name}`, onclick: () => fight(o, true) }, `Best of ${o.bestOf}`) : null)]
        : h("p.quiet", {}, `Beat ${C.stillToBeat(data, save, o)} more first.`));
  }

  // The Side Deck sits out until a match's second game. Siding lasts for the match, never changing the saved deck.
  const yourDeck = () => {
    const { main, extra, side } = C.activeDeck(save);
    return { main, extra, side };
  };
  const playGame = (o, deck, options) => shell.duel({ name: "You", deck: { main: deck.main, extra: deck.extra }, stars: stars(deck), prestige: C.prestigeOf(save) },
    { name: o.name, deck: o.cpuDeck ?? o.deck, stars: stars(o.deck), face: data.cards[o.face], portrait: o.portrait }, options);

  // One duel beats anyone. A boss can be played as a match instead, which pays more.
  async function fight(o, match = false) {
    if (match) return nextGame(o, C.newMatch(o.bestOf), yourDeck());
    const r = await playGame(o, yourDeck());
    if (r.result === "quit") return opponents();
    finish(o, r);
  }
  async function nextGame(o, match, deck, first) {
    const { deck: theirs, side, swap } = o.match, sided = match.game > 1 ? C.swapSide(data, { ...theirs, side }, swap) : theirs;
    const r = await playGame({ ...o, deck: theirs, cpuDeck: { main: sided.main, extra: sided.extra } }, deck, { first, match });
    // Giving up ends the match. So does a viewer that can't run the engine at all.
    if (r.result === "quit") return opponents();
    if (r.result === "blocked") return finish(o, r, true);
    C.recordGame(match, r.result, r.matchKill);
    if (match.winner) return finish(o, { ...r, result: match.winner, title: match.winner === "win" ? "You win the match" : "You lose the match",
      how: `${match.wins[0]} to ${match.wins[1]} in games. ${typeof r.how === "string" ? r.how : ""}` }, true);
    between(o, match, deck, r);
  }
  // The cards a win brought. Beyond the duel's own, each group says what it is for.
  function wonSection(o, { win, match, chapter }) {
    const total = win.length + match.length + chapter.length, era = C.ERAS[o.era];
    if (!total) return null;
    // The prize goes first: it is the one a player doesn't expect.
    const groups = [[`Prize for finishing ${era}`, chapter, `For beating the last boss of ${era} the first time: the promo and prize cards you were still missing. It is paid once.`],
      ["Best-of-three bonus", match], ["For winning", win]]
      .filter(([, ids]) => ids.length);
    const labelled = match.length > 0 || chapter.length > 0;
    return h("section", { "aria-label": "Cards you won" },
      h("p", {}, total === 1 ? "You also win 1 random unowned card:" : `You also win ${total} random unowned cards:`),
      h("div.won-groups", {}, groups.flatMap(([label, ids, why]) => [
        labelled ? h("h2", {}, `${label}: ${ids.length}`) : null, why ? h("p.why", {}, why) : null,
        h("ul.cards.won.list", { "aria-label": label }, ids.map((id) => prize(id)))])));
  }
  // The result of a duel, or of a whole match: its rewards are paid here, once.
  function finish(o, r, match = false) {
    // A duel that broke off, or that the engine abandoned, counts for neither side.
    const counts = ["win", "loss", "draw"].includes(r.result), before = { packs: openPacks(), opponents: openOpponents(), ready: C.canPrestige(data, save) };
    const reward = counts ? C.recordDuel(save, o, r.result === "win", match) : null;
    const won = r.result === "win" ? C.wonCards(data, save, o, reward.first, Math.random, match) : { win: [], match: [], chapter: [] };
    if (counts) remember();
    const news = [...openPacks().filter((p) => !before.packs.includes(p)).map((p) => `${p} packs are now in the shop.`),
      ...openOpponents().filter((n) => !before.opponents.includes(n)).map((n) => `${n} will duel you now.`),
      ...(!before.ready && C.canPrestige(data, save) ? ["You have beaten every opponent. You can now prestige from the Duel screen."] : [])];
    document.title = NAME;
    const next = button("Continue", () => opponents(), "main big");
    next.dataset.back = "";
    const star = stars(r.result === "loss" ? o.deck : yourDeck())[0];
    root.replaceChildren(h("main.camp.over", {},
      h("div.outcome", {}, h("div.thumb", { "aria-hidden": "true" }, cardFace(star)), h("div", {}, h("h1", {}, r.title), h("p.lead", {}, r.how),
      reward ? h("p.reward", {}, `You earn ${dpText(reward.dp)}${reward.first ? " for your first win" : ""}${C.prestigeOf(save) ? `, with your ${C.prestigeOf(save) * C.PRESTIGE_PERCENT}% prestige bonus` : ""}. You have ${purse()}.`) : null,
      reward?.first && o.end ? h("p.lead", {}, `“${o.end}”${o === last() ? " You have finished the campaign." : ""}`) : null,
      news.map((n) => h("p", {}, n)),
      wonSection(o, won),
      h("div.buttons", {}, next, button(match ? "Play the match again" : "Duel again", () => fight(o, match)), button("Go to the shop", () => shop()), r.recordButton)))));
    // Focus leaves the result at its top, where a long list of cards would otherwise scroll it away.
    root.querySelector(".act").focus({ preventScroll: true });
  }

  // ---- Between the games of a match ------------------------------------------------------------
  // The score, the last game's result, side decking, and who goes first. `before` is the deck as the match began.
  function between(o, match, deck, r, before = yourDeck(), chosen = null) {
    const chooser = C.whoChooses(match), { main, extra } = C.sideBalance(before, deck), even = !main && !extra;
    const box = h("section.read-card", { "aria-live": "polite" });
    const redraw = (next, pick, focus) => { between(o, match, next, r, before, pick); (document.querySelector(focus) ?? document.querySelector(".siding .read-card button"))?.focus({ preventScroll: true }); };
    const move = (pile, id) => { shell.sound(pile === "side" ? "set" : "draw"); redraw(C.moveSide(data, deck, pile, id), deck[pile].filter((x) => x === id).length > 1 ? [pile, id] : null, "#swap"); };
    const show = (pile, id) => read(box, id, h("button.act.main", { type: "button", id: "swap", "data-sound": "", onclick: () => move(pile, id) }, pile === "side" ? "Move to deck" : "Move to Side Deck"));
    const list = (label, piles, name) => h("ul.cards.list", { "data-list": name, "aria-label": label },
      piles.flatMap((pile) => [...deck[pile].reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map())].sort(([a], [b]) => order(a, b))
        .map(([id, n]) => tile(id, n, () => show(pile, id), "", 3, () => move(pile, id)))));
    const need = [["Main Deck", main], ["Extra Deck", extra]].filter(([, n]) => n)
      .map(([name, n]) => `${n > 0 ? "take" : "put"} ${Math.abs(n)} card${Math.abs(n) === 1 ? "" : "s"} ${n > 0 ? "out of" : "back into"} your ${name}`).join(", and ");
    const go = (first) => { removeEventListener("beforeunload", guard); nextGame(o, match, deck, first); };
    const start = (label, first, cls) => h("button.act", { type: "button", class: cls, disabled: !even, onclick: () => go(first) }, label);
    const leave = button("Leave the match", () => confirmDialog({ title: "Leave this match?", text: "It ends here, with no result, and its score is lost.",
      yes: "Leave", no: "Keep playing", cls: "danger", act: () => { removeEventListener("beforeunload", guard); opponents(); } }));
    leave.dataset.back = "";
    const side = before.side.length > 0;
    const places = [...root.querySelectorAll(".siding [data-list]")].map((l) => [l.dataset.list, l.scrollTop]);
    root.replaceChildren(h("main.camp.between", {},
      h("header", {}, h("h1", {}, `You ${match.wins[0]}, ${o.name} ${match.wins[1]}`),
        h("p", {}, `${r.title}. `, r.how, ` Game ${match.game} is next.`)),
      side ? h("div.siding", {}, box,
        h("div.pile-of", {}, h("h2", {}, `Your deck ${deck.main.length + deck.extra.length}`), list("Cards in your deck", ["main", "extra"], "siding-deck")),
        h("div.pile-of", {}, h("h2", {}, `Side Deck ${deck.side.length}`), list("Cards in your Side Deck", ["side"], "siding-side")))
        : h("p.quiet.siding-none", {}, "Your Side Deck is empty. You can fill it in Deck Construction before your next match."),
      h("footer", {},
        h("p", { role: "status" }, !even ? `To continue, ${need}.`
          : chooser === "you" ? "You lost, so you choose who goes first." : chooser === false ? `${o.name} lost, and will go first.` : "A coin toss decides who goes first."),
        h("div.buttons", {}, chooser === "you" ? [start("Go first", true, "main"), start("Go second", false)] : start(`Start game ${match.game}`, chooser, "main"),
          side && (deck.main.join() !== before.main.join() || deck.extra.join() !== before.extra.join()) ? button("Undo changes", () => redraw(before, null, ".between footer .act")) : null,
          r.recordButton, leave))));
    for (const [key, top] of places) root.querySelector(`[data-list="${key}"]`).scrollTop = top;
    if (side) {
      const [pile, id] = chosen ?? (deck.side.length ? ["side", deck.side[0]] : ["main", deck.main[0]]);
      show(pile, id);
    }
    addEventListener("beforeunload", guard);
  }
  // A match in progress is lost if the page goes.
  const guard = (e) => { e.preventDefault(); e.returnValue = ""; };
  const stars = (deck) => [...deck.main, ...deck.extra].map((id) => data.cards[id]).filter(isMonster).sort((a, b) => b.atk - a.atk || b.def - a.def).slice(0, 3);
  const openPacks = () => C.allPacks(data).filter((p) => C.packOpen(data, save, p)).map((p) => p.set);
  const openOpponents = () => data.opponents.filter((o) => C.opponentOpen(data, save, o)).map((o) => o.name);

  // ---- Shop ------------------------------------------------------------------------------------
  const special = (era) => ({ set: `Special pack: ${C.ERAS[era]}`, era });
  const leftIn = (era) => data.extras[era].special.filter((id) => !save.owned[id]).length;
  // Asks how many packs to buy, then opens them all.
  function buy(pack) {
    const most = C.packsAffordable(data, save, pack);
    const count = h("input", { type: "number", id: "quantity", min: 1, max: most, step: 1, value: 1, inputmode: "numeric", required: true });
    const pay = h("button.act.main", { type: "submit", "data-sound": "" }), ok = () => count.validity.valid;
    const price = () => { pay.disabled = !ok(); pay.textContent = ok() ? `Buy for ${dpText(count.valueAsNumber * C.formatOf(pack).price)}` : "Buy"; };
    count.addEventListener("input", price);
    const d = dialog(pack.set,
      h("p.quiet", {}, `${dpText(C.formatOf(pack).price)} a pack. You can buy up to ${most}.`),
      h("form.quantity", { novalidate: true, onsubmit: (e) => {
        e.preventDefault();
        const got = ok() ? C.buyPacks(data, save, pack, count.valueAsNumber, Math.random) : null;
        if (got) { const turned = convert(); remember(); d.close(); shell.sound("shuffle"); shop(got, pack, count.valueAsNumber, turned); }
      } }, h("label", { for: "quantity" }, "How many packs?"), count, h("div.buttons", {}, pay, button("Cancel", () => d.close()))));
    price();
    count.select();
  }
  // Rarest first, then the cards that are new.
  const best = (a, b) => Object.keys(C.TIERS).indexOf(b.tier) - Object.keys(C.TIERS).indexOf(a.tier) || b.isNew - a.isNew || order(a.id, b.id);
  function shop(pulls = null, opened = null, packs = 0, turned = null) {
    const box = h("section.read-card", { "aria-live": "polite" });
    const offer = (art, name, about, label, enabled, act, count = "") => h("li", {}, art, name, h("p", {}, about), h("p", { class: "count-of", title: "Cards you have" }, count),
      h("div.buttons", {}, h("button.act.main", { type: "button", disabled: !enabled, onclick: act }, label)));
    // A deck costs much more than a pack and has no quantity to ask for, so it is confirmed.
    const buyDeck = (name, cards, price, pay) => confirmDialog({ title: `Buy the ${name} deck?`, text: `All ${cards} cards for ${dpText(price)}. You have ${purse()}.`,
      yes: `Buy for ${dpText(price)}`, sound: "", act: () => {
        const at = root.querySelector(".shelves").scrollTop;
        if (pay()) { shell.sound("coinflip"); const got = convert(); remember(); shop(); root.querySelector(".shelves").scrollTop = at; announce(got); }
      } });
    const packOffer = (pack) => {
      const { size, price } = C.formatOf(pack);
      const unlocked = C.packOpen(data, save, pack), { have, total } = C.progress(data, save, pack.set);
      return offer(productArt(data, pack.set, coverOf(pack.set), "pack"), deckName(pack.set.replace(" (TCG)", ""), () => showPack(pack), "h3"), unlocked ? `${size} cards for ${dpText(price)}` : `Sold once you have beaten ${pack.after} opponents.`,
        unlocked ? "Buy" : "Locked", C.packsAffordable(data, save, pack) > 0, () => buy(pack), unlocked ? `${have}/${total}` : "");
    };
    const specialOffer = (era) => {
      const unlocked = C.specialOpen(data, save, era), left = leftIn(era), after = data.opponents.filter((o) => o.era < era).length + C.SPECIAL_AFTER;
      return offer(productArt(data, special(era).set, data.extras[era].special[0], "pack"), deckName(special(era).set, () => showSpecial(era), "h3"), unlocked ? `${C.SPECIAL_SIZE} cards you don't have and can't get from any other pack or deck, for ${dpText(C.PACK_PRICE)}.` : `Sold once you have beaten ${after} opponents.`,
        !unlocked ? "Locked" : left ? "Buy" : "You have them all", C.packsAffordable(data, save, special(era)) > 0, () => buy(special(era)), unlocked ? `${left} left` : "");
    };
    // Structure decks have a tab of their own, in order of release, each sold from its checkpoint on.
    const structures = () => data.structures.map((d) => {
      const bought = save.starters.includes(d.set), unlocked = C.structureOpen(data, save, d), [e, c] = d.after;
      return offer(productArt(data, d.set, coverOf(d.set), "box"), deckName(d.title, () => shell.showCards(d.set, marks(d.cards))),
        unlocked || bought ? `Structure deck of ${d.cards.length} cards.` : `Structure deck. Sold once you have beaten the boss of ${C.ERAS[e]} ${YEARS[e][c - 1]}.`,
        bought ? "Bought" : unlocked ? `Buy for ${dpText(C.STRUCTURE_PRICE)}` : "Locked", !bought && unlocked && C.canPay(save, C.STRUCTURE_PRICE),
        () => buyDeck(d.title, d.cards.length, C.STRUCTURE_PRICE, () => C.buyStructure(data, save, d)));
    });
    // Start on the newest era that is open.
    const tab = picked.shop ?? `era-${openEras().at(-1)}`, era = +tab.slice(4);
    const starter = (set) => {
      const later = data.laterStarters.find((d) => d.set === set), unlocked = C.starterOpen(data, save, set), ids = data.sets[set].map((c) => c.id);
      const bought = save.starters.includes(set);
      return offer(productArt(data, set, coverOf(set), "box"), deckName(nameOfStarter(set), () => shell.showCards(set, marks(ids))),
        unlocked || bought ? `All ${ids.length} cards of the deck.` : `Starter deck. Sold once you have beaten the boss of ${C.ERAS[later.after[0]]} ${YEARS[later.after[0]][later.after[1] - 1]}.`,
        bought ? "Bought" : unlocked ? `Buy for ${dpText(C.STARTER_PRICE)}` : "Locked", !bought && unlocked && C.canPay(save, C.STARTER_PRICE),
        () => buyDeck(nameOfStarter(set), ids.length, C.STARTER_PRICE, () => C.buyStarter(data, save, set)));
    };
    // An era's packs are in groups, each with a heading. Decks need none: their tab names them.
    const groups = () => [...C.packGroups(data, era).map(([label, packs]) => [label, packs.map(packOffer)]), ["Special pack", [specialOffer(era)]]];
    const name = { "data-list": `shop-${tab}` }, decks = (list) => h("ul.list.offers.shelves", name, list);
    const shelf = tab === "structures" ? decks(structures()) : tab === "decks" ? decks([...data.starters, ...data.laterStarters.map((d) => d.set)].map(starter))
      : C.eraOpen(data, save, era) ? h("div.list.shelves", name, groups().map(([label, packs]) => h("section", {}, h("h2", {}, label), h("ul.offers", {}, packs)))) : null;
    const offers = [eraTabs("shop", tab, () => shop(), [["decks", "Starter decks"], ["structures", "Structure decks"]]),
      shelf ?? h("p.quiet", {}, `Beat ${before(era).at(-1).name} to open these packs.`)];
    // The cards from a pack take the place of the shelves until they are put away.
    page("shop", "Shop",
      pulls ? h("section.pulls", { "aria-label": "Cards from your pack" }, h("header", {}, h("h2", {}, `From ${packs > 1 ? `${packs} packs of ` : ""}${opened.set}`),
          turned?.count ? h("p.converted", { role: "status", tabindex: 0 }, convertedText(turned)) : null),
        h("ul.cards.list", { "data-list": "pulls" }, [...pulls].sort(best).map((p) => pulled(p, () => read(box, p.id)))),
        h("div.buttons", {}, h("button.act.main", { type: "button", id: "again", disabled: !C.packsAffordable(data, save, opened), onclick: () => buy(opened) }, "Buy more"), button("Done", () => shop())),
        box) : null,
      ...(pulls ? [] : offers));
    if (pulls) root.querySelector("#again").focus({ preventScroll: true });
  }

  // ---- Collection ------------------------------------------------------------------------------
  // Cards from outside the boosters and starter decks share one shelf per era.
  const EXTRAS = "Special, tournament and promo cards";
  const extraShelves = new Map(Object.entries(C.ERAS).map(([era, name]) => [`${EXTRAS}: ${name}`, +era]));
  const shelf = (set) => (extraShelves.has(set) ? C.extrasOf(data, extraShelves.get(set)) : data.sets[set].map((c) => c.id));
  const shelves = () => {
    const entry = (set) => [set, set, `${shelf(set).filter((id) => save.owned[id]).length}/${shelf(set).length}`];
    return [...Object.entries(C.ERAS).map(([era, name]) => ({ group: name, options: [...C.allPacks(data).filter((p) => p.era === +era).map((p) => p.set), `${EXTRAS}: ${name}`].map(entry) })),
      { group: "Starter decks", options: [...data.starters, ...data.laterStarters.map((d) => d.set)].map(entry) },
      { group: "Structure decks", options: data.structures.map((d) => entry(d.set)) }];
  };
  // Every place each card was printed, in the order of the shelves. Worked out when first searched.
  let printed = null;
  function printings(id) {
    if (!printed) {
      printed = new Map();
      for (const [set] of shelves().flatMap((g) => g.options)) {
        for (const card of extraShelves.has(set) ? shelf(set).map((id) => ({ id })) : data.sets[set]) {
          if (!printed.has(card.id)) printed.set(card.id, []);
          printed.get(card.id).push({ set, ...card });
        }
      }
    }
    return printed.get(id) ?? [];
  }
  const SHOWN = 50;
  // A search box for card names. A result is one printing of a card, and `go` is given the one chosen.
  function finder(go) {
    const results = h("div.results", { id: "found", tabindex: -1, hidden: true });
    const list = () => [...results.querySelectorAll("button")];
    const show = () => {
      const text = input.value.trim(), found = C.findCards(data, text).flatMap(printings);
      results.hidden = !text;
      results.scrollTop = 0;
      results.replaceChildren(h("p.quiet", { role: "status" }, !found.length ? `No card name matches "${text}". Try fewer letters.`
        : found.length > SHOWN ? `First ${SHOWN} of ${found.length.toLocaleString("en")} printings` : `${found.length} printing${found.length === 1 ? "" : "s"}`),
        h("ul", {}, found.slice(0, SHOWN).map((p) => h("li", {}, h("button", { type: "button", onclick: () => go(p) }, cardFace(data.cards[p.id]),
          h("span.what", {}, h("b", {}, data.cards[p.id].name), h("small", {}, [p.set.replace(" (TCG)", ""), p.rarity].filter(Boolean).join(" · "))),
          h("span.tally", { class: save.owned[p.id] ? "" : "none" }, save.owned[p.id] ? `Owned ${save.owned[p.id]}` : "Missing"))))));
    };
    const input = h("input", { type: "search", id: "search", placeholder: "Search card names", "aria-label": "Search card names", "aria-controls": "found", autocomplete: "off", spellcheck: "false", oninput: show, onfocus: show });
    return h("div.search", {
      // Leaving the box and its results puts them away; so does Escape, which must not also close the panel.
      onfocusout: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) results.hidden = true; },
      onkeydown: (e) => {
        const all = list(), at = all.indexOf(document.activeElement);
        if (e.key === "Escape" && !results.hidden) { e.preventDefault(); e.stopPropagation(); input.focus(); results.hidden = true; }
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); (e.key === "ArrowDown" ? all[at + 1] : all[at - 1] ?? input)?.focus(); }
        else if (e.key === "Enter" && at < 0 && !results.hidden) { e.preventDefault(); all[0]?.click(); }
      },
    }, input, results);
  }
  // Opens the set a search result is in, at its card.
  function reveal({ set, id }) {
    collection(set, id);
    const card = root.querySelector(`ul.cards [data-card="${id}"]`), list = card.closest("ul");
    list.scrollTop += card.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - card.offsetHeight) / 2;
    card.classList.add("found");
    card.focus({ preventScroll: true });
  }
  function collection(set = data.packs[0].set, chosen = null) {
    const { have, total } = C.progress(data, save);
    const box = h("section.read-card", { "aria-live": "polite" }), ids = shelf(set).sort(order);
    const show = (id) => {
      const tier = C.cardTier(data, save, id), owned = save.owned[id] ?? 0, limit = data.cards[id].limit;
      read(box, id,
        tier && owned < limit ? h("button.act", { type: "button", id: "buy", "data-sound": "coinflip", disabled: !C.canPay(save, C.TIERS[tier].buy), onclick: () => { if (C.buyCard(data, save, id)) { remember(); collection(set, id); } } }, `Buy for ${dpText(C.TIERS[tier].buy)}`)
          : tier ? null : h("p.quiet", {}, C.allExtras(data).includes(id) ? "Not sold alone. Win it, or find it in the special pack." : "Not for sale until a pack or deck that holds it is in the shop."));
    };
    page("collection", "Collection",
      h("p.lead", {}, `${have.toLocaleString("en")} of ${total.toLocaleString("en")} cards.`),
      h("div.filters.finder", {}, finder(reveal),
        dropdown({ id: "set", label: "Set", value: set, options: shelves(), onpick: (s) => { collection(s); document.getElementById("set").focus({ preventScroll: true }); } })),
      h("div.browse", {}, box,
        h("ul.cards.list", { "data-list": `set-${set}` }, ids.map((id) => tile(id, save.owned[id] || null, () => show(id), save.owned[id] ? "" : "missing")))));
    show(chosen ?? ids[0]); // a card is always on show, as in deck construction
  }

  // ---- Save files ------------------------------------------------------------------------------
  const unreadable = () => { try { return localStorage.getItem(LOST_KEY); } catch { return null; } };
  const download = (text) => {
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    h("a", { href: url, download: "duel-campaign-save.json" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  function importSave(then) {
    const note = h("p.quiet", { "aria-live": "polite" }, "Loading a file replaces the progress kept here.");
    const pick = h("input", { type: "file", accept: ".json,application/json", "aria-label": "Save file", onchange: async (e) => {
      try { save = C.parseSave(data, await e.target.files[0].text()); const turned = convert(); remember(); d.close(); then(); announce(turned); }
      catch (error) { note.textContent = error instanceof SyntaxError ? "That file isn't a save from this game." : error.message; }
    } });
    const d = dialog("Load a save file", note, pick, h("div.buttons", {}, button("Close", () => d.close(), "main")));
  }
  // What the settings panel offers for the saved campaign. `redraw` shows the panel again after a change.
  function saveControls(redraw) {
    if (!save) open();
    const erase = () => { save = null; try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing to remove */ } redraw(); };
    const keep = button("Download", () => download(JSON.stringify(save))), over = button("Start over", () =>
      confirmDialog({ title: "Erase this campaign?", text: "Your cards, DP, wins and prestige are deleted for good.", yes: "Erase", no: "Keep it", cls: "danger", act: erase }));
    keep.disabled = over.disabled = !save;
    over.classList.add("warns");
    return [h("p.quiet", {}, save ? "Your progress is kept here. Download it to keep a copy or to move it to another device." : "No campaign is saved here."),
      stored ? null : h("p.warn", { role: "alert" }, "This browser won't keep your progress."),
      h("div.buttons", {}, keep, button("Load a file", () => importSave(redraw))),
      // Erasing stands apart, so it isn't pressed by mistake.
      h("div.erase", {}, over)].filter(Boolean);
  }

  // For debugging: infinite DP for the saved campaign. Turning it on asks for the password; turning it off doesn't.
  function debugControls(redraw) {
    const set = (on) => { if (on) save.infinite = true; else delete save.infinite; remember(); redraw(); document.getElementById("infinite-dp")?.focus({ preventScroll: true }); };
    const ask = () => {
      const error = h("p.warn", { role: "alert", id: "debug-error" });
      const word = h("input", { type: "password", id: "debug-password", autocomplete: "off", "aria-describedby": "debug-error", oninput: () => { error.textContent = ""; } });
      const d = dialog("Infinite DP", h("form.quantity", { novalidate: true, onsubmit: (e) => {
        e.preventDefault();
        if (word.value === DEBUG_PASSWORD) { d.close(); set(true); } else { error.textContent = "That password is wrong."; word.select(); }
      } }, h("label", { for: "debug-password" }, "Password"), word, error,
      h("div.buttons", {}, h("button.act.main", { type: "submit" }, "Turn on"), button("Cancel", () => d.close()))));
      word.focus();
    };
    const toggle = button(save?.infinite ? "Turn off infinite DP" : "Infinite DP", () => (save.infinite ? set(false) : ask()));
    toggle.id = "infinite-dp"; toggle.disabled = !save;
    return [h("p.quiet", {}, !save ? "Start a campaign to use this." : save.infinite ? `Infinite DP is on. Turned off, you have ${dpText(save.dp)}.` : "Buy anything in the campaign without spending DP. Needs a password."),
      h("div.buttons", {}, toggle)];
  }

  // Reads the kept save. One from before extra copies were turned into DP has them turned now.
  function open() {
    load();
    if (save) announce(convert());
  }

  return { enter: () => { if (!save) open(); if (save) menu(); else newGame(); }, saveControls, debugControls };
}
