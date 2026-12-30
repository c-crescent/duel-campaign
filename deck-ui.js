// Deck construction, over the whole window: the chosen card, the deck under its three tabs, and the storage
// (the owned cards that are not in the deck). The rules, filters and sorts are in campaign.js.
import * as C from "./campaign.js";
import { attributeName, button, dropdown, h, raceName, tabBar } from "./card-ui.js";

// Side by side, the deck is exactly as wide as a whole number of its card columns, and the storage gets the rest.
const DECK_SHARE = 0.62, DECK_COLUMNS = 10; // of the width beside the chosen card, and the most columns
function fitColumns(builder, list) {
  builder.style.removeProperty("--deck");
  const [box, deck] = builder.children, row = getComputedStyle(builder), cards = getComputedStyle(list);
  const card = parseFloat(cards.getPropertyValue("--w")), gap = parseFloat(cards.columnGap);
  const around = list.offsetWidth - list.clientWidth + parseFloat(cards.paddingLeft) + parseFloat(cards.paddingRight);
  const share = (builder.clientWidth - box.offsetWidth - 2 * parseFloat(row.columnGap)) * DECK_SHARE;
  const columns = Math.max(2, Math.min(DECK_COLUMNS, Math.floor((share - around + gap) / (card + gap))));
  builder.style.setProperty("--deck", `${Math.ceil(columns * (card + gap) - gap + around)}px`);
}

const PILES = [["main", "Main", C.DECK_MAX], ["side", "Side", C.SIDE_MAX], ["extra", "Extra", C.EXTRA_MAX]];

// `ui` is what campaign-ui.js lends: the data and save, how to draw and read a card, and how to show the panel.
export function deckEditor(ui) {
  const { data } = ui;
  let tab = "main", open = false, filters = { ...C.NO_FILTERS };
  // The ban list the deck is checked against: the next duel's, until the player picks another.
  let picked = null;

  return function editor(chosen = null, wanted = null) {
    if (wanted) picked = wanted === C.nextList(data, ui.save()) ? null : wanted;
    const save = ui.save(), list = picked ?? C.nextList(data, save), deck = save.deck, homeOf = (id) => (C.isExtra(data, id) ? "extra" : "main");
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
      const have = save.owned[id] ?? 0, used = C.inDeck(save, id), limit = C.limitOn(data, list, id), home = homeOf(id);
      const full = (pile) => deck[pile].length >= PILES.find(([key]) => key === pile)[2];
      const spare = used < Math.min(have, limit);
      // Small buttons: -1, +1 to the deck, and +1 to the Side Deck in its own colour.
      const step = (key, text, label, cls, disabled, act) => h("button.act.step", { type: "button", id: key, class: cls, disabled, "aria-label": label, title: label, onclick: () => { act(); editor(id); refocus(); } }, text);
      ui.read(box, id, h("p.quiet", {}, `${used} in your deck, ${have} owned, ${limit ? `limit ${limit}` : "forbidden"}${limit < 3 ? ` by the ${list.name} list` : ""}.`),
        step("remove", "\u22121", "Take out", "", !used, () => takeOut(id)),
        step("add", "+1", "Add to deck", "main", !spare || full(home), () => add(id, home)),
        step("add-side", "+1", "Add to side", "side", !spare || full("side"), () => add(id, "side")));
    };
    // After a change, the keyboard stays with the buttons of the card it changed.
    const refocus = () => document.querySelector(".builder .read-card button:enabled")?.focus({ preventScroll: true });

    // ---- The deck ------------------------------------------------------------------------------
    const size = { main: `${deck.main.length} cards (${C.DECK_MIN} to ${C.DECK_MAX})`, side: `${deck.side.length} of ${C.SIDE_MAX} cards. They come in between the games of a boss match.`, extra: `${deck.extra.length} of ${C.EXTRA_MAX} Fusion and Synchro Monsters` };
    const tabs = tabBar("Your deck", PILES.map(([key, name]) => [key, `${name} ${deck[key].length}`]), tab, (key) => { tab = key; redraw(chosen, `tab-${key}`); });
    const inDeck = h("ul.cards.list", { id: "in-deck", "data-list": `deck-${tab}`, "aria-label": `Cards in your ${tab} deck` },
      counted(deck[tab]).map(([id, n]) => ui.tile(id, n, () => { chosen = id; show(id); }, "", C.limitOn(data, list, id))));

    // ---- The storage ---------------------------------------------------------------------------
    const spare = h("ul.cards.list", { id: "spare", "data-list": "spare", "aria-label": "Storage" }), found = h("span.quiet", { "aria-live": "polite" });
    const fill = () => {
      const cards = C.storage(data, save, filters);
      found.textContent = `${cards.length} card${cards.length === 1 ? "" : "s"}`;
      spare.replaceChildren(...cards.map(([id, n]) => ui.tile(id, n, () => { chosen = id; show(id); }, "", C.limitOn(data, list, id))));
    };
    const set = (key, value) => { filters[key] = value; spare.scrollTop = 0; fill(); };
    const select = (key, label, options, value = String) => dropdown({ id: `filter-${key}`, label, options, value: filters[key], onpick: (v) => set(key, value(v)) });
    const owned = Object.keys(save.owned).map((id) => data.cards[id]).filter((c) => c.type & 1);
    const present = (key, name) => [...new Set(owned.map((c) => String(c[key])))].map((v) => [v, name(data, v)]).sort((a, b) => a[1].localeCompare(b[1]));
    const kinds = [["", "Any kind"], ...[[1, "Monsters"], [2, "Spells"], [4, "Traps"]].map(([bit, name]) => ({ group: name,
      options: Object.keys(C.KINDS[bit]).map((k) => [`${bit}:${k}`, `${k} ${name.slice(0, -1)}`]) }))];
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

    const reached = C.openLists(data, save), banList = dropdown({ id: "ban-list", label: "Ban list", value: data.lists.indexOf(list),
      options: data.lists.flatMap((l, i) => (reached.includes(l) || l === list ? [[i, `${l.name} ban list`]] : [])),
      onpick: (i) => { editor(chosen, data.lists[+i]); document.getElementById("ban-list").focus({ preventScroll: true }); } });
    const problems = [...C.deckProblems(data, save), ...C.listBreaks(data, list, deck).map((b) =>
      `${data.cards[b.id].name}: ${b.limit ? `the list allows ${b.limit}` : "forbidden"}, take out ${b.remove}`)];
    ui.show({ key: "deck", title: "Deck construction", full: true, close: ui.leave, body: [
      ui.warning(),
      h("div.ban-row", {}, banList, problems.length ? h("ul.warn", { role: "alert" }, problems.map((p) => h("li", {}, p))) : null),
      h("div.builder", {}, box,
        h("div.pile-of", {}, tabs, h("p.quiet.count", { id: "deck-count" }, size[tab]), inDeck),
        h("div.pile-of", {}, h("div.head-row", {}, h("h2", {}, "Storage"), found),
          h("div.search-row", {}, h("input", { type: "search", id: "find", "aria-label": "Find a card by name or text", placeholder: "Find by name or text", value: filters.search, oninput: (e) => set("search", e.target.value) }), toggle),
          more, spare))].filter(Boolean) });
    fill();
    const builder = inDeck.closest(".builder");
    new ResizeObserver(() => builder.isConnected && fitColumns(builder, inDeck)).observe(builder);
    fitColumns(builder, inDeck);
    // A card is always on show, so its column is never empty.
    chosen ??= counted(deck[tab])[0]?.[0] ?? C.storage(data, save)[0]?.[0] ?? null;
    if (chosen) show(chosen);
  };
}
