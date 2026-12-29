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
  function page(tab, title, ...body) {
    document.title = `${title} · Duel campaign`;
    const nav = [["Opponents", opponents], ["Shop", shop], ["Collection", collection], ["Deck", editor]];
    root.replaceChildren(h("main.camp", {},
      h("header.camp-top", {},
        h("button.plain", { type: "button", onclick: shell.leave }, "Free duel"),
        h("nav", { "aria-label": "Campaign" }, nav.map(([name, go]) => h("button.plain", { type: "button", "aria-current": name === tab ? "page" : undefined, onclick: () => go() }, name))),
        h("p.purse", {}, h("b", { id: "dp" }, dpText(save.dp)), h("span", {}, `${C.beaten(data, save)} of ${data.opponents.length} beaten`)),
        h("button.plain", { type: "button", onclick: saveMenu }, "Save file")),
      stored ? null : h("p.warn", { role: "alert" }, "This browser won't keep your progress. Use Save file to download it before you leave."),
      h("h1", {}, title), ...body));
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
    document.title = "New campaign · Duel campaign";
    root.replaceChildren(h("main.camp", {},
      h("header.camp-top", {}, h("button.plain", { type: "button", onclick: shell.leave }, "Back"), h("button.plain", { type: "button", onclick: importSave }, "Load a save file")),
      h("h1", {}, "Choose the deck you start with"),
      unreadable() ? h("p.warn", { role: "alert" }, "This version of the game can't read your saved campaign. It has been set aside. ",
        h("button.plain", { type: "button", onclick: () => download(unreadable()) }, "Download it")) : null,
      h("p.lead", {}, `It is yours to keep. Beat opponents to earn DP, open packs, and work your way to ${last().name}.`),
      h("ul.offers", {}, data.starters.map((set) => h("li", {}, productArt(data, set, coverOf(set), "box"), h("h2", {}, nameOfStarter(set)), h("p", {}, `Strength: ${data.strengths[set]}`),
        h("div.buttons", {}, button(`Start with ${nameOfStarter(set)}`, () => { save = C.newSave(data, set); remember(); opponents(); }, "main"),
          button("See the cards", () => shell.showCards(set))))))));
  }

  // ---- Opponents -------------------------------------------------------------------------------
  function opponents() {
    const problems = C.deckProblems(data, save);
    page("Opponents", "Choose an opponent",
      problems.length ? h("p.warn", { role: "alert" }, "Your deck can't duel yet. ", h("button.plain", { type: "button", onclick: editor }, "Fix it in the deck editor")) : null,
      save.wins[last().id] ? h("p.lead", {}, `You beat ${last().name} and finished the campaign. Packs and rematches stay open.`) : null,
      Object.entries(C.ERAS).map(([era, name]) => {
        const list = data.opponents.filter((o) => o.era === +era);
        return h("section", { "aria-label": name }, h("h2.era", {}, name),
          C.eraOpen(data, save, +era) ? h("ul.offers", {}, list.map((o) => offerDuel(o, problems))) : h("p.quiet", {}, `${list.length} more opponents. Beat ${data.opponents.filter((o) => o.era < +era).at(-1).name} to meet them.`));
      }));
  }
  function offerDuel(o, problems) {
    const open = C.opponentOpen(data, save, o), wins = save.wins[o.id] ?? 0;
    return h("li", { class: open ? "" : "locked", "data-opponent": o.id },
      h("h2", {}, open ? o.name : "Locked"),
      h("p.quiet", {}, open ? o.place : `Beat the ${data.opponents.filter((x) => x.tier < o.tier).length} opponents before this one first.`),
      open ? h("p", {}, `“${o.line}”`) : null,
      open ? h("p", {}, wins ? `Beaten ${wins === 1 ? "once" : `${wins} times`}. A win pays ${dpText(o.repeat)}.` : `First win pays ${dpText(o.first)}.`) : null,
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
    root.replaceChildren(h("main.camp.over", {},
      h("h1", {}, r.title), h("p.lead", {}, r.how),
      reward ? h("p.reward", {}, `You earn ${dpText(reward.dp)}${reward.first ? " for your first win" : ""}. You have ${dpText(save.dp)}.`) : null,
      reward?.first && o.end ? h("p.lead", {}, `“${o.end}”${o === last() ? " You have finished the campaign." : ""}`) : null,
      news.map((n) => h("p", {}, n)),
      cards.length ? h("section", { "aria-label": "Cards you won" }, h("p", {}, cards.length === 1 ? "You also win a card:" : `You also win ${cards.length} cards:`),
        h("ul.cards.won", {}, cards.map((id) => h("li", {}, cardFace(data.cards[id]), h("span.note", {}, data.cards[id].name))))) : null,
      h("div.buttons", {}, button("Continue", opponents, "main big"), button("Duel again", () => fight(o)), button("Go to the shop", shop), r.recordButton)));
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
    page("Shop", "Shop",
      pulls ? h("section.pulls", { "aria-label": "Cards from your pack" }, h("h2", {}, `From ${opened.set}`),
        h("ul.cards", {}, pulls.map((p) => tile(p.id, p.tier ? `${C.TIERS[p.tier].label}${p.isNew ? ", new" : ""}` : "new", () => read(box, p.id), p.isNew ? "new" : ""))),
        h("div.buttons", {}, h("button.act.main", { type: "button", id: "again", disabled: save.dp < C.PACK_PRICE || (!opened.code && !leftIn(opened.era)), onclick: () => open(opened) }, `Open another for ${dpText(C.PACK_PRICE)}`), button("Done", () => shop())),
        box) : null,
      eras.flatMap((era) => [h("h2.era", {}, C.ERAS[era]), h("ul.offers", {}, boosters(era), specialOffer(era))]),
      h("h2", {}, "Starter decks"),
      h("ul.offers", {}, data.starters.filter((s) => !save.starters.includes(s)).map((set) =>
        offer(productArt(data, set, coverOf(set), "box"), nameOfStarter(set), "All 50 cards of the deck.", `Buy for ${dpText(C.STARTER_PRICE)}`, save.dp >= C.STARTER_PRICE, () => { if (C.buyStarter(data, save, set)) { remember(); shop(); } }))));
    if (pulls) { root.querySelector("#again").focus({ preventScroll: true }); root.querySelector(".pulls").scrollIntoView(); }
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
    page("Collection", "Collection",
      h("p.lead", {}, `${have} of ${total} cards. ${here.have} of ${here.total} in this set.`),
      h("div.filters", {},
        h("label", {}, "Set ", h("select", { id: "set", onchange: (e) => collection(e.target.value) }, shelves().map((s) => h("option", { value: s, selected: s === set }, s)))),
        h("button.act", { type: "button", disabled: !sale.count, onclick: () => { C.sellSpares(data, save); remember(); collection(set); } }, sale.count ? `Sell ${sale.count} spare cards for ${dpText(sale.dp)}` : "No spare cards")),
      box,
      h("ul.cards", {}, shelf(set).sort(order).map((id) => tile(id, save.owned[id] ? `×${save.owned[id]}` : "missing", () => show(id), save.owned[id] ? "" : "missing"))));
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
    const spare = h("ul.cards", { id: "spare", "aria-label": "Cards not in your deck" });
    const list = () => spare.replaceChildren(...Object.keys(save.owned).map(Number)
      .filter((id) => save.owned[id] > C.inDeck(save, id) && (!view.kind || data.cards[id].type & view.kind) && data.cards[id].name.toLowerCase().includes(view.search.trim().toLowerCase()))
      .sort(order).map((id) => tile(id, `×${save.owned[id] - C.inDeck(save, id)}`, () => show(id))));
    page("Deck", "Your deck",
      h("p.lead", { id: "deck-count" }, `${save.deck.main.length} cards in the Main Deck (${C.DECK_MIN} to ${C.DECK_MAX}), ${save.deck.extra.length} in the Extra Deck (up to ${C.EXTRA_MAX}).`),
      problems.length ? h("ul.warn", { role: "alert" }, problems.map((p) => h("li", {}, p))) : null,
      box,
      h("ul.cards", { id: "in-deck", "aria-label": "Cards in your deck" }, counted([...save.deck.main, ...save.deck.extra]).map(([id, n]) => tile(id, `×${n}`, () => show(id)))),
      h("h2", {}, "Your other cards"),
      h("div.filters", {},
        h("label", {}, "Show ", h("select", { id: "kind", onchange: (e) => { view.kind = +e.target.value; list(); } }, [["everything", 0], ["monsters", 1], ["Spells", 2], ["Traps", 4]].map(([name, bit]) => h("option", { value: bit, selected: view.kind === bit }, name)))),
        h("input", { type: "search", "aria-label": "Find a card by name", placeholder: "Find a card", value: view.search, oninput: (e) => { view.search = e.target.value; list(); } })),
      spare);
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
  function importSave() {
    const note = h("p.quiet", { "aria-live": "polite" }, "Loading a file replaces the progress kept in this browser.");
    const pick = h("input", { type: "file", accept: ".json,application/json", "aria-label": "Save file", onchange: async (e) => {
      try { save = C.parseSave(data, await e.target.files[0].text()); remember(); d.close(); opponents(); }
      catch (error) { note.textContent = error instanceof SyntaxError ? "That file isn't a save from this game." : error.message; }
    } });
    const d = dialog("Load a save file", note, pick, h("div.buttons", {}, button("Close", () => d.close(), "main")));
  }
  function saveMenu() {
    const d = dialog("Save file", h("p", {}, "Your progress is kept in this browser. Download it to keep a copy or to move it to another device."),
      h("div.buttons", {}, button("Download", () => download(JSON.stringify(save)), "main"), button("Load a file", () => { d.close(); importSave(); }),
        button("Start over", (e) => {
          if (!e.currentTarget.dataset.sure) { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = "Erase this campaign?"; return; }
          d.close(); save = null; try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing to remove */ } newGame();
        }), button("Close", () => d.close())));
  }

  return () => { if (!save) load(); if (save) opponents(); else newGame(); };
}
