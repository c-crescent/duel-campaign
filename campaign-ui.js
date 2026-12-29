// The campaign's screens: opponents, shop, collection and deck editor. Their rules are in campaign.js.
import * as C from "./campaign.js";
import { button, cardFace, dialog, h, isMonster, productArt, typeLine } from "./card-ui.js";

const SAVE_KEY = "ygo-campaign-save", LOST_KEY = "ygo-campaign-save-unreadable";

// `shell` is what ui.js lends: the data, the page's root, how to leave, and `duel(you, cpu)`, which plays one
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

  const nameOfStarter = (set) => set.replace("Starter Deck: ", "");
  const dpText = (n) => `${n.toLocaleString("en")} DP`;
  const last = () => data.opponents.at(-1);

  // ---- Shared pieces ---------------------------------------------------------------------------
  const TABS = [["duel", "Duel", () => opponents()], ["deck", "Deck Construction", () => editor()], ["shop", "Shop", () => shop()], ["collection", "Collection", () => collection()]];
  // The campaign's menu, with `panel` slid in beside it. Before a deck is chosen, only the way out works.
  function menu(panel = null) {
    shell.show({ mode: "Campaign", back: shell.leave, panel,
      status: save ? h("p.purse", {}, h("b", { id: "dp" }, dpText(save.dp)), h("span", {}, `${C.beaten(data, save)} of ${data.opponents.length} beaten`)) : null,
      items: TABS.map(([key, label, go]) => [key, label, go, !save]) });
  }
  function page(key, title, ...body) {
    menu({ key, title, close: () => menu(), body: [
      stored ? null : h("p.warn", { role: "alert" }, "This browser won't keep your progress. Download your save from Settings before you leave."), ...body] });
  }
  // A card to look at, with whatever can be done with it.
  function read(box, id, ...actions) {
    const c = data.cards[id];
    box.replaceChildren(h("div.picture", {}, cardFace(c)), h("div.words", {},
      h("h3", {}, c.name), h("p.type", {}, `${typeLine(data, c)}${isMonster(c) ? `. ATK ${c.atk}, DEF ${c.def}` : ""}`),
      h("p.text", { tabindex: 0 }, c.desc.replace(/\r/g, "")), h("div.buttons", {}, ...actions)));
  }
  const tile = (id, note, onclick, cls = "") => h("li", { class: cls },
    h("button.card", { type: "button", "data-card": id, "aria-label": `${data.cards[id].name}${note ? `, ${note}` : ""}`, onclick }, cardFace(data.cards[id])),
    note ? h("span.note", {}, note) : null);
  const order = (a, b) => {
    const x = data.cards[a], y = data.cards[b], kind = (c) => (c.type & 1 ? (C.isExtra(data, c.id) ? 3 : 0) : c.type & 2 ? 1 : 2);
    return kind(x) - kind(y) || y.atk - x.atk || x.name.localeCompare(y.name);
  };

  // The card on the front of our own pack and box designs: the set's strongest monster of its highest rarity.
  const coverOf = (set) => {
    const top = (rarity) => ["common", "rare", "super", "ultra"].indexOf(C.tierOf(rarity ?? "Common").replace("secret", "ultra"));
    return data.sets[set].filter((c) => isMonster(data.cards[c.id]))
      .sort((a, b) => top(b.rarity) - top(a.rarity) || data.cards[b.id].atk - data.cards[a.id].atk)[0].id;
  };

  // ---- A new game ------------------------------------------------------------------------------
  function newGame() {
    menu({ key: "new", title: "Choose the deck you start with", close: shell.leave, body: [
      unreadable() ? h("p.warn", { role: "alert" }, "This version of the game can't read your saved campaign. It has been set aside. ",
        h("button.plain", { type: "button", onclick: () => download(unreadable()) }, "Download it")) : null,
      h("p.lead", {}, `It is yours to keep. Beat opponents to earn DP, open packs, and work your way to ${last().name}.`),
      h("ul.list.offers", { "data-list": "new" }, data.starters.map((set) => h("li", {}, productArt(data, set, coverOf(set), "box"), h("h2", {}, nameOfStarter(set)), h("p", {}, `Strength: ${data.strengths[set]}`),
        h("div.buttons", {}, button(`Start with ${nameOfStarter(set)}`, () => { save = C.newSave(data, set); remember(); opponents(); }, "main"),
          button("See the cards", () => shell.showCards(set)))))),
      h("div.buttons", {}, button("Load a save file", () => importSave(opponents)))] });
  }

  // ---- Opponents -------------------------------------------------------------------------------
  function opponents() {
    const problems = C.deckProblems(data, save);
    page("duel", "Choose an opponent",
      problems.length ? h("p.warn", { role: "alert" }, "Your deck can't duel yet. ", h("button.plain", { type: "button", onclick: () => editor() }, "Fix it in the deck editor")) : null,
      save.wins[last().id] ? h("p.lead", {}, `You beat ${last().name} and finished the campaign. Packs and rematches stay open.`) : null,
      h("ul.list.rows", { "data-list": "duel" }, Object.entries(C.ERAS).flatMap(([era, name]) => {
        const list = data.opponents.filter((o) => o.era === +era);
        return [h("li.head", {}, h("h2", {}, name)),
          ...(C.eraOpen(data, save, +era) ? list.map((o) => offerDuel(o, problems)) : [h("li.head", {}, h("p.quiet", {}, `${list.length} more opponents. Beat ${data.opponents.filter((o) => o.era < +era).at(-1).name} to meet them.`))])];
      })));
  }
  function offerDuel(o, problems) {
    const open = C.opponentOpen(data, save, o), wins = save.wins[o.id] ?? 0;
    return h("li.opponent", { class: open ? "" : "locked", "data-opponent": o.id },
      h("div.words", {}, h("h3", {}, open ? o.name : "Locked"),
        h("p.quiet", {}, open ? o.place : `Beat the ${data.opponents.filter((x) => x.tier < o.tier).length} opponents before this one first.`),
        open ? h("p", {}, `“${o.line}”`) : null,
        open ? h("p.quiet", {}, wins ? `Beaten ${wins === 1 ? "once" : `${wins} times`}. A win pays ${dpText(o.repeat)}.` : `First win pays ${dpText(o.first)}.`) : null),
      h("div.buttons", {}, h("button.act.main", { type: "button", disabled: !open || problems.length > 0, "aria-label": open ? `Duel ${o.name}` : "Locked", onclick: () => fight(o) }, "Duel")));
  }

  async function fight(o) {
    const you = { name: "You", deck: save.deck, stars: stars(save.deck) };
    const r = await shell.duel(you, { name: o.name, deck: o.deck, skill: o.skill, stars: stars(o.deck) });
    if (r.result === "quit") return opponents();
    // A duel that broke off, or that the engine abandoned, counts for neither side.
    const counts = ["win", "loss", "draw"].includes(r.result), before = { packs: openPacks(), opponents: openOpponents() };
    const reward = counts ? C.recordDuel(save, o, r.result === "win") : null;
    const cards = r.result === "win" ? C.winCards(data, save, o, reward.first, Math.random) : [];
    if (counts) remember();
    const news = [...openPacks().filter((p) => !before.packs.includes(p)).map((p) => `${p} packs are now in the shop.`),
      ...openOpponents().filter((n) => !before.opponents.includes(n)).map((n) => `${n} will duel you now.`)];
    document.title = "Duel campaign";
    root.replaceChildren(h("main.camp.over", {}, h("header.ribbon", {}, h("b", {}, "Campaign")),
      h("div.outcome", {}, h("h1", {}, r.title), h("p.lead", {}, r.how),
      reward ? h("p.reward", {}, `You earn ${dpText(reward.dp)}${reward.first ? " for your first win" : ""}. You have ${dpText(save.dp)}.`) : null,
      reward?.first && o.end ? h("p.lead", {}, `“${o.end}”${o === last() ? " You have finished the campaign." : ""}`) : null,
      news.map((n) => h("p", {}, n)),
      cards.length ? h("section", { "aria-label": "Cards you won" }, h("p", {}, cards.length === 1 ? "You also win a card:" : `You also win ${cards.length} cards:`),
        h("ul.cards.won.list", {}, cards.map((id) => h("li", {}, cardFace(data.cards[id]), h("span.note", {}, data.cards[id].name))))) : null,
      h("div.buttons", {}, button("Continue", () => opponents(), "main big"), button("Duel again", () => fight(o)), button("Go to the shop", () => shop()), r.recordButton))));
    root.querySelector(".act").focus();
  }
  const stars = (deck) => [...deck.main, ...deck.extra].map((id) => data.cards[id]).filter(isMonster).sort((a, b) => b.atk - a.atk || b.def - a.def).slice(0, 3);
  const openPacks = () => data.packs.filter((p) => C.packOpen(data, save, p)).map((p) => p.set);
  const openOpponents = () => data.opponents.filter((o) => C.opponentOpen(data, save, o)).map((o) => o.name);

  // ---- Shop ------------------------------------------------------------------------------------
  const special = (era) => ({ set: `Special pack: ${C.ERAS[era]}`, era });
  const leftIn = (era) => data.extras[era].special.filter((id) => !save.owned[id]).length;
  function shop(pulls = null, opened = null) {
    const open = (pack) => {
      const got = pack.code ? C.openPack(data, save, pack, Math.random) : C.openSpecial(data, save, pack.era, Math.random)?.map((id) => ({ id, tier: null, isNew: true }));
      if (got) { remember(); shop(got, pack); }
    };
    const box = h("section.read-card", { "aria-live": "polite" });
    const offer = (art, name, about, label, enabled, act) => h("li", {}, art, h("h2", {}, name), h("p", {}, about),
      h("div.buttons", {}, h("button.act.main", { type: "button", disabled: !enabled, onclick: act }, label)));
    const boosters = (era) => data.packs.filter((pack) => pack.era === era).map((pack) => {
      const unlocked = C.packOpen(data, save, pack), { have, total } = C.progress(data, save, pack.set);
      return offer(productArt(data, pack.set, coverOf(pack.set), "pack"), pack.set, unlocked ? `${C.PACK_SIZE} cards. You have ${have} of its ${total}.` : `Sold once you have beaten ${pack.after} opponents.`,
        unlocked ? `Open a pack for ${dpText(C.PACK_PRICE)}` : "Locked", unlocked && save.dp >= C.PACK_PRICE, () => open(pack));
    });
    const specialOffer = (era) => {
      const unlocked = C.specialOpen(data, save, era), left = leftIn(era), after = data.opponents.filter((o) => o.era < era).length + C.SPECIAL_AFTER;
      return offer(productArt(data, special(era).set, data.extras[era].special[0], "pack"), special(era).set, unlocked ? `${C.SPECIAL_SIZE} cards you don't have, from reprint sets and decks. ${left} left.` : `Sold once you have beaten ${after} opponents.`,
        !unlocked ? "Locked" : left ? `Open a pack for ${dpText(C.PACK_PRICE)}` : "You have them all", unlocked && left > 0 && save.dp >= C.PACK_PRICE, () => open(special(era)));
    };
    // The newest era comes first.
    const eras = Object.keys(C.ERAS).map(Number).filter((era) => C.eraOpen(data, save, era)).reverse();
    const offers = h("ul.list.offers", { "data-list": "shop" },
      eras.flatMap((era) => [h("li.head", {}, h("h2", {}, C.ERAS[era])), ...boosters(era), specialOffer(era)]),
      data.starters.some((s) => !save.starters.includes(s)) ? h("li.head", {}, h("h2", {}, "Starter decks")) : null,
      data.starters.filter((s) => !save.starters.includes(s)).map((set) =>
        offer(productArt(data, set, coverOf(set), "box"), nameOfStarter(set), "All 50 cards of the deck.", `Buy for ${dpText(C.STARTER_PRICE)}`, save.dp >= C.STARTER_PRICE, () => { if (C.buyStarter(data, save, set)) { remember(); shop(); } })));
    // The cards from a pack take the place of the shelves until they are put away.
    page("shop", "Shop",
      pulls ? h("section.pulls", { "aria-label": "Cards from your pack" }, h("h2", {}, `From ${opened.set}`),
        h("ul.cards.list", { "data-list": "pulls" }, pulls.map((p) => tile(p.id, p.tier ? `${C.TIERS[p.tier].label}${p.isNew ? ", new" : ""}` : "new", () => read(box, p.id), p.isNew ? "new" : ""))),
        h("div.buttons", {}, h("button.act.main", { type: "button", id: "again", disabled: save.dp < C.PACK_PRICE || (!opened.code && !leftIn(opened.era)), onclick: () => open(opened) }, `Open another for ${dpText(C.PACK_PRICE)}`), button("Done", () => shop())),
        box) : offers);
    if (pulls) root.querySelector("#again").focus({ preventScroll: true });
  }

  // ---- Collection ------------------------------------------------------------------------------
  // Cards from outside the boosters and starter decks share one shelf per era.
  const EXTRAS = "Special, tournament and promo cards";
  const extraShelves = new Map(Object.entries(C.ERAS).map(([era, name]) => [`${EXTRAS}: ${name}`, +era]));
  const shelves = () => [...data.packs.map((p) => p.set), ...data.starters, ...extraShelves.keys()];
  const shelf = (set) => (extraShelves.has(set) ? C.extrasOf(data, extraShelves.get(set)) : data.sets[set].map((c) => c.id));
  function collection(set = data.packs[0].set, chosen = null) {
    const { have, total } = C.progress(data, save), here = { have: shelf(set).filter((id) => save.owned[id]).length, total: shelf(set).length }, sale = C.sellSpares(data, save, true);
    const box = h("section.read-card", { "aria-live": "polite" }, h("p.quiet", {}, "Choose a card to read it."));
    const show = (id) => {
      const tier = C.cardTier(data, save, id), owned = save.owned[id] ?? 0, limit = data.cards[id].limit;
      read(box, id, h("p.quiet", {}, `You own ${owned}. A deck may hold ${limit}.`),
        tier && owned < limit ? h("button.act", { type: "button", id: "buy", disabled: save.dp < C.TIERS[tier].buy, onclick: () => { if (C.buyCard(data, save, id)) { remember(); collection(set, id); } } }, `Buy for ${dpText(C.TIERS[tier].buy)}`)
          : tier ? null : h("p.quiet", {}, C.allExtras(data).includes(id) ? "Not sold alone. Win it, or find it in the special pack." : "Not for sale until its pack is in the shop."));
    };
    page("collection", "Collection",
      h("p.lead", {}, `${have} of ${total} cards. ${here.have} of ${here.total} in this set.`),
      h("div.filters", {},
        h("label", {}, "Set ", h("select", { id: "set", onchange: (e) => collection(e.target.value) }, shelves().map((s) => h("option", { value: s, selected: s === set }, s)))),
        h("button.act", { type: "button", disabled: !sale.count, onclick: () => { C.sellSpares(data, save); remember(); collection(set); } }, sale.count ? `Sell ${sale.count} spare cards for ${dpText(sale.dp)}` : "No spare cards")),
      h("div.browse", {}, box,
        h("ul.cards.list", { "data-list": `set-${set}` }, shelf(set).sort(order).map((id) => tile(id, save.owned[id] ? `×${save.owned[id]}` : "missing", () => show(id), save.owned[id] ? "" : "missing")))));
    if (chosen) show(chosen);
  }

  // ---- Deck editor -----------------------------------------------------------------------------
  const view = { kind: 0, search: "" };
  function editor(chosen = null) {
    const box = h("section.read-card", { "aria-live": "polite" }, h("p.quiet", {}, "Choose a card to read it, then add it or take it out."));
    const pileOf = (id) => save.deck[C.isExtra(data, id) ? "extra" : "main"];
    const move = (id, by) => {
      const pile = pileOf(id);
      if (by > 0) pile.push(id); else pile.splice(pile.lastIndexOf(id), 1);
      remember(); editor(id);
    };
    const show = (id) => {
      const have = save.owned[id] ?? 0, used = C.inDeck(save, id), limit = data.cards[id].limit;
      read(box, id, h("p.quiet", {}, `${used} in your deck, ${have} owned, limit ${limit}.`),
        h("button.act.main", { type: "button", id: "add", disabled: used >= Math.min(have, limit) || (C.isExtra(data, id) ? save.deck.extra.length >= C.EXTRA_MAX : save.deck.main.length >= C.DECK_MAX), onclick: () => move(id, 1) }, "Add to deck"),
        h("button.act", { type: "button", id: "remove", disabled: !used, onclick: () => move(id, -1) }, "Take out"));
    };
    const counted = (list) => [...list.reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map())].sort(([a], [b]) => order(a, b));
    const problems = C.deckProblems(data, save);
    const spare = h("ul.cards.list", { id: "spare", "data-list": "spare", "aria-label": "Cards not in your deck" });
    const list = () => spare.replaceChildren(...Object.keys(save.owned).map(Number)
      .filter((id) => save.owned[id] > C.inDeck(save, id) && (!view.kind || data.cards[id].type & view.kind) && data.cards[id].name.toLowerCase().includes(view.search.trim().toLowerCase()))
      .sort(order).map((id) => tile(id, `×${save.owned[id] - C.inDeck(save, id)}`, () => show(id))));
    const filters = h("div.filters", {},
      h("label", {}, "Show ", h("select", { id: "kind", onchange: (e) => { view.kind = +e.target.value; list(); } }, [["everything", 0], ["monsters", 1], ["Spells", 2], ["Traps", 4]].map(([name, bit]) => h("option", { value: bit, selected: view.kind === bit }, name)))),
      h("input", { type: "search", "aria-label": "Find a card by name", placeholder: "Find a card", value: view.search, oninput: (e) => { view.search = e.target.value; list(); } }));
    page("deck", "Deck construction",
      h("p.lead", { id: "deck-count" }, `${save.deck.main.length} cards in the Main Deck (${C.DECK_MIN} to ${C.DECK_MAX}), ${save.deck.extra.length} in the Extra Deck (up to ${C.EXTRA_MAX}).`),
      problems.length ? h("ul.warn", { role: "alert" }, problems.map((p) => h("li", {}, p))) : null,
      h("div.browse", {}, box,
        h("div.pile-of", {}, h("h2", {}, "In your deck"),
          h("ul.cards.list", { id: "in-deck", "data-list": "in-deck", "aria-label": "Cards in your deck" }, counted([...save.deck.main, ...save.deck.extra]).map(([id, n]) => tile(id, `×${n}`, () => show(id))))),
        h("div.pile-of", {}, h("h2", {}, "Your other cards"), filters, spare)));
    list();
    if (chosen) { show(chosen); box.querySelector("button:enabled")?.focus({ preventScroll: true }); }
  }

  // ---- Save files ------------------------------------------------------------------------------
  const unreadable = () => { try { return localStorage.getItem(LOST_KEY); } catch { return null; } };
  const download = (text) => {
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    h("a", { href: url, download: "duel-campaign-save.json" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  function importSave(then) {
    const note = h("p.quiet", { "aria-live": "polite" }, "Loading a file replaces the progress kept in this browser.");
    const pick = h("input", { type: "file", accept: ".json,application/json", "aria-label": "Save file", onchange: async (e) => {
      try { save = C.parseSave(data, await e.target.files[0].text()); remember(); d.close(); then(); }
      catch (error) { note.textContent = error instanceof SyntaxError ? "That file isn't a save from this game." : error.message; }
    } });
    const d = dialog("Load a save file", note, pick, h("div.buttons", {}, button("Close", () => d.close(), "main")));
  }
  // What the settings panel offers for the saved campaign. `redraw` shows the panel again after a change.
  function saveControls(redraw) {
    if (!save) load();
    const keep = button("Download", () => download(JSON.stringify(save))), over = button("Start over", (e) => {
      if (!e.currentTarget.dataset.sure) { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = "Erase this campaign?"; return; }
      save = null; try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing to remove */ } redraw();
    });
    keep.disabled = over.disabled = !save;
    return [h("p.quiet", {}, save ? "Your progress is kept in this browser. Download it to keep a copy or to move it to another device." : "No campaign is saved in this browser."),
      stored ? null : h("p.warn", { role: "alert" }, "This browser won't keep your progress."),
      h("div.buttons", {}, keep, button("Load a file", () => importSave(redraw)), over)].filter(Boolean);
  }

  return { enter: () => { if (!save) load(); if (save) menu(); else newGame(); }, saveControls };
}
