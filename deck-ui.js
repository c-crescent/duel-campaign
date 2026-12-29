// Deck construction, over the whole window: the chosen card, the deck under its three tabs, and the storage
// (the owned cards that are not in the deck). The rules, filters and sorts are in campaign.js.
import * as C from "./campaign.js";
import { attributeName, button, h, raceName } from "./card-ui.js";

const PILES = [["main", "Main", C.DECK_MAX], ["side", "Side", C.SIDE_MAX], ["extra", "Extra", C.EXTRA_MAX]];

// `ui` is what campaign-ui.js lends: the data and save, how to draw and read a card, and how to show the panel.
export function deckEditor(ui) {
  const { data } = ui;
  let tab = "main", open = false, filters = { ...C.NO_FILTERS };

  return function editor(chosen = null) {
    const save = ui.save(), deck = save.deck, homeOf = (id) => (C.isExtra(data, id) ? "extra" : "main");
    const counted = (list) => [...list.reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map())].sort(([a], [b]) => ui.order(a, b));
    const box = h("section.read-card", { "aria-live": "polite" }, h("p.quiet", {}, "Choose a card to read it."));
    const redraw = (id, focus) => { editor(id); document.getElementById(focus)?.focus({ preventScroll: true }); };

    const add = (id, pile) => { deck[pile].push(id); ui.remember(); };
    // Takes one copy out, from the tab on screen if it holds one.
    const takeOut = (id) => {
      const pile = [deck[tab], deck[homeOf(id)], deck.side].find((p) => p.includes(id));
      pile.splice(pile.lastIndexOf(id), 1); ui.remember();
    };
    const show = (id) => {
      const have = save.owned[id] ?? 0, used = C.inDeck(save, id), limit = data.cards[id].limit, home = homeOf(id);
      const full = (pile) => deck[pile].length >= PILES.find(([key]) => key === pile)[2];
      const spare = used < Math.min(have, limit);
      const put = (key, label, pile, cls) => h("button.act", { type: "button", id: key, class: cls, disabled: !spare || full(pile), onclick: () => { add(id, pile); editor(id); refocus(); } }, label);
      ui.read(box, id, h("p.quiet", {}, `${used} in your deck, ${have} owned, limit ${limit}.`),
        put("add", "Add to deck", home, "main"), put("add-side", "Add to side", "side", ""),
        h("button.act", { type: "button", id: "remove", disabled: !used, onclick: () => { takeOut(id); editor(id); refocus(); } }, "Take out"));
    };
    // After a change, the keyboard stays with the buttons of the card it changed.
    const refocus = () => document.querySelector(".builder .read-card button:enabled")?.focus({ preventScroll: true });

    // ---- The deck ------------------------------------------------------------------------------
    const size = { main: `${deck.main.length} cards (${C.DECK_MIN} to ${C.DECK_MAX})`, side: `${deck.side.length} of ${C.SIDE_MAX} cards. Side Deck cards sit out of duels.`, extra: `${deck.extra.length} of ${C.EXTRA_MAX} Fusion and Synchro Monsters` };
    const tabs = h("div.tabs", { role: "tablist", "aria-label": "Your deck" }, PILES.map(([key, name]) => h("button", {
      type: "button", role: "tab", id: `tab-${key}`, "aria-selected": String(tab === key), onclick: () => { tab = key; redraw(chosen, `tab-${key}`); },
    }, `${name} ${deck[key].length}`)));
    const inDeck = h("ul.cards.list", { id: "in-deck", "data-list": `deck-${tab}`, "aria-label": `Cards in your ${tab} deck` },
      counted(deck[tab]).map(([id, n]) => ui.tile(id, `×${n}`, () => { chosen = id; show(id); })));

    // ---- The storage ---------------------------------------------------------------------------
    const spare = h("ul.cards.list", { id: "spare", "data-list": "spare", "aria-label": "Storage" }), found = h("span.quiet", { "aria-live": "polite" });
    const list = () => {
      const cards = C.storage(data, save, filters);
      found.textContent = `${cards.length} card${cards.length === 1 ? "" : "s"}`;
      spare.replaceChildren(...cards.map(([id, n]) => ui.tile(id, `×${n}`, () => { chosen = id; show(id); })));
    };
    const set = (key, value) => { filters[key] = value; spare.scrollTop = 0; list(); };
    const select = (key, label, options, value = String) => h("select", { id: `filter-${key}`, "aria-label": label, onchange: (e) => set(key, value(e.target.value)) },
      options.map((o) => (Array.isArray(o) ? h("option", { value: o[0], selected: String(filters[key]) === String(o[0]) }, o[1]) : o)));
    const owned = Object.keys(save.owned).map((id) => data.cards[id]).filter((c) => c.type & 1);
    const present = (key, name) => [...new Set(owned.map((c) => String(c[key])))].map((v) => [v, name(data, v)]).sort((a, b) => a[1].localeCompare(b[1]));
    const kinds = [["", "Any kind"], ...[[1, "Monsters"], [2, "Spells"], [4, "Traps"]].map(([bit, name]) => h("optgroup", { label: name },
      Object.keys(C.KINDS[bit]).map((k) => h("option", { value: `${bit}:${k}`, selected: filters.kind === `${bit}:${k}` }, `${k} ${name.slice(0, -1)}`))))];
    const more = h("div.more", { class: open ? "open" : "" },
      select("type", "Card type", [[0, "All cards"], [1, "Monsters"], [2, "Spells"], [4, "Traps"]], Number),
      select("kind", "Kind", kinds),
      select("attribute", "Attribute", [[0, "Any attribute"], ...present("attribute", attributeName)], Number),
      select("race", "Monster type", [["", "Any monster type"], ...present("race", raceName)]),
      select("level", "Level", [[0, "Any level"], ...Array.from({ length: 12 }, (_, i) => [i + 1, `Level ${i + 1}`])], Number),
      select("sort", "Sort by", Object.entries(C.SORTS).map(([key, name]) => [key, `Sort: ${name}`])),
      h("button.act", { type: "button", id: "reverse", "aria-pressed": String(filters.reverse), onclick: () => { filters.reverse = !filters.reverse; redraw(chosen, "reverse"); } }, "Reverse order"),
      button("Reset filters", () => { filters = { ...C.NO_FILTERS }; redraw(chosen, "find"); }));
    const toggle = h("button.act.filter-toggle", { type: "button", "aria-expanded": String(open), onclick: (e) => {
      open = !open; more.classList.toggle("open", open); e.currentTarget.setAttribute("aria-expanded", String(open));
    } }, "Filters");

    const problems = C.deckProblems(data, save);
    ui.show({ key: "deck", title: "Deck construction", full: true, close: ui.leave, body: [
      ui.warning(),
      problems.length ? h("ul.warn", { role: "alert" }, problems.map((p) => h("li", {}, p))) : null,
      h("div.builder", {}, box,
        h("div.pile-of", {}, tabs, h("p.quiet.count", { id: "deck-count" }, size[tab]), inDeck),
        h("div.pile-of", {}, h("div.head-row", {}, h("h2", {}, "Storage"), found),
          h("div.search-row", {}, h("input", { type: "search", id: "find", "aria-label": "Find a card by name or text", placeholder: "Find by name or text", value: filters.search, oninput: (e) => set("search", e.target.value) }), toggle),
          more, spare))].filter(Boolean) });
    list();
    // A card is always on show, so its column is never empty.
    chosen ??= counted(deck[tab])[0]?.[0] ?? C.storage(data, save)[0]?.[0] ?? null;
    if (chosen) show(chosen);
  };
}
