// Deck construction: the list of the player's decks, and the editor, which takes the whole window: the chosen card,
// the deck under its three tabs, and the storage (the owned cards that are not in it). The rules, filters and sorts
// are in campaign.js.
import * as C from "./campaign.js";
import { attributeName, button, confirmDialog, dialog, dropdown, h, raceName, showBanList, tabBar } from "./card-ui.js";
import { dragCards } from "./drag.js";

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
// The super types each pile can hold, as the editor counts them.
const MAIN_TYPES = [["monster", "Monsters"], ["spell", "Spells"], ["trap", "Traps"]], EXTRA_TYPES = [["fusion", "Fusion"], ["synchro", "Synchro"]];
const PILE_TYPES = { main: MAIN_TYPES, side: [...MAIN_TYPES, ...EXTRA_TYPES], extra: EXTRA_TYPES };

// A choice between the player's decks.
export const deckChoice = (save, id, onpick) => dropdown({ id, label: "Your deck", value: save.active,
  options: save.decks.map((d, i) => [i, d.name]), onpick: (i) => onpick(+i) });

// The ban list a deck is built to: any the player has reached, or whichever the next opponent uses.
function banChoice(data, save, deck, id, onpick) {
  const reached = C.openLists(data, save), own = data.lists.find((l) => C.listKey(l) === deck.list);
  return h("div.ban-choice", {}, h("span", { "aria-hidden": "true" }, "Ban list"), dropdown({ id, label: `Ban list for ${deck.name}`, value: own ? deck.list : "",
    options: [["", `Next opponent's: ${C.nextList(data, save).name}`],
      ...data.lists.filter((l) => reached.includes(l) || l === own).map((l) => [C.listKey(l), l.name])],
    onpick: (key) => { deck.list = key || null; onpick(); document.getElementById(id)?.focus({ preventScroll: true }); } }),
    h("button.act.view-list", { type: "button", "aria-label": `See the cards on the ban list for ${deck.name}`, onclick: () => showBanList(data, C.deckList(data, save, deck)) }, "View"));
}

// What stops a deck from duelling, and what its own ban list forbids in it.
const faults = (data, save, deck) => [...C.deckProblems(data, save, deck), ...C.listBreaks(data, C.deckList(data, save, deck), deck).map((b) =>
  `${data.cards[b.id].name}: ${b.limit ? `the list allows ${b.limit}` : "forbidden"}, take out ${b.remove}`)];

// A deck's name, which opens the box to change it; `done` redraws the screen once it has.
const nameButton = (id, save, i, done) => h("button.rename-name", { type: "button", id, title: "Rename this deck", onclick: () => renameDialog(save, i, done) }, save.decks[i].name);
function renameDialog(save, i, done) {
  const error = h("p.warn", { role: "alert", id: "deck-name-error" });
  const name = h("input", { type: "text", id: "deck-name", maxlength: C.NAME_MAX, value: save.decks[i].name, autocomplete: "off", "aria-describedby": "deck-name-error",
    oninput: () => { error.textContent = ""; name.removeAttribute("aria-invalid"); } });
  const d = dialog("Rename deck", h("form.quantity", { novalidate: true, onsubmit: (e) => {
    e.preventDefault();
    if (C.renameDeck(save, i, name.value)) { d.close(); done(); return; }
    error.textContent = name.value.trim() ? "Another deck has that name." : "Type a name for the deck.";
    name.setAttribute("aria-invalid", "true");
    name.focus();
  } }, h("label", { for: "deck-name" }, "Deck name"), name, error,
  h("div.buttons", {}, h("button.act.main", { type: "submit" }, "Rename"), button("Cancel", () => d.close()))));
  name.select();
}

// The list of decks: add, copy, rename and delete them, give each a ban list, and pick the one to duel with.
// `ui` is what campaign-ui.js lends, and `edit(i)` opens a deck in the editor.
export function deckShelf(ui) {
  const { data } = ui;
  return function shelf(focus = null) {
    const save = ui.save(), full = save.decks.length >= C.DECKS_MAX;
    const redraw = (to) => { ui.remember(); shelf(to); };
    const row = (deck, i) => {
      const mine = i === save.active, wrong = faults(data, save, deck);
      const act = (key, text, onclick, label, cls = "", disabled = false) => h("button.act", { type: "button", id: `${key}-${i}`, class: cls, disabled, "aria-label": label, onclick }, text);
      return h("li.deck-row", { class: mine ? "mine" : "", "data-deck": deck.name },
        h("div.words", {}, h("h2", {}, nameButton(`name-${i}`, save, i, () => redraw(`name-${i}`))),
          h("p.quiet", {}, `${deck.main.length} Main, ${deck.side.length} Side, ${deck.extra.length} Extra`),
          h("p", { class: wrong.length ? "warn" : "ready" }, wrong.length ? `${wrong[0]}${wrong.length > 1 ? `, and ${wrong.length - 1} more` : ""}` : "✓ Ready")),
        banChoice(data, save, deck, `list-${i}`, () => redraw()),
        h("div.buttons", {},
          mine ? h("p.using", { id: `use-${i}`, tabindex: -1 }, "✓ Used to duel") : act("use", "Use to duel", () => { save.active = i; redraw(`use-${i}`); }, `Use to duel: ${deck.name}`),
          act("edit", "Edit", () => ui.edit(i), `Edit ${deck.name}`, "main"),
          act("rename", "Rename", () => renameDialog(save, i, () => redraw(`rename-${i}`)), `Rename ${deck.name}`),
          act("copy", "Copy", () => { const at = C.addDeck(save, i); redraw(`edit-${at}`); }, `Copy ${deck.name}`, "", full),
          act("delete", "Delete", () => confirmDialog({ title: `Delete ${deck.name}?`, text: "The deck is gone for good. Its cards stay in your collection.",
            yes: "Delete", no: "Keep it", cls: "danger", act: () => { C.deleteDeck(save, i); redraw("new-deck"); } }), `Delete ${deck.name}`, "", save.decks.length < 2)));
    };
    ui.page("deck", "Your decks",
      h("div.head-row", {}, h("button.act", { type: "button", id: "new-deck", disabled: full, onclick: () => { const at = C.addDeck(save); ui.remember(); ui.edit(at); } }, "New deck"),
        h("span.quiet", {}, full ? `${C.DECKS_MAX} decks is the most you can keep.` : `${save.decks.length} deck${save.decks.length === 1 ? "" : "s"}`)),
      h("ul.list.decks", { "data-list": "decks" }, save.decks.map(row)));
    if (focus) document.getElementById(focus)?.focus({ preventScroll: false });
  };
}

// `ui` is what campaign-ui.js lends: the data and save, how to draw and read a card, and how to show the panel.
export function deckEditor(ui) {
  const { data } = ui;
  let tab = "main", open = false, filters = { ...C.NO_FILTERS };
  let editing = 0; // the place of the deck in the list
  let reading = false; // on an upright phone the chosen card is a strip until it is opened to be read

  // `wanted` is a ban list to build the deck to from now on.
  return function editor(at = ui.save().active, wanted = null, chosen = null) {
    if (at !== editing) { editing = at; tab = "main"; reading = false; }
    if (wanted) {
      ui.save().decks[at].list = wanted === C.nextList(data, ui.save()) ? null : C.listKey(wanted);
      ui.remember();
    }
    const save = ui.save(), deck = save.decks[editing], list = C.deckList(data, save, deck), homeOf = (id) => (C.isExtra(data, id) ? "extra" : "main");
    const counted = (list) => [...list.reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map())].sort(([a], [b]) => ui.order(a, b));
    const box = h("section.read-card", { "aria-live": "polite", class: reading ? "open" : "" }, h("p.quiet", {}, "Choose a card to read it."));
    const openCard = (on) => {
      reading = on; box.classList.toggle("open", on);
      const b = box.querySelector(".expand");
      if (b) { b.textContent = on ? "Less" : "Read"; b.setAttribute("aria-expanded", String(on)); }
    };
    box.addEventListener("click", (e) => { if (e.target.closest(".picture")) openCard(!reading); });
    box.addEventListener("keydown", (e) => { if (e.key === "Escape" && reading) { e.preventDefault(); e.stopPropagation(); openCard(false); } });
    const pick = (id) => { chosen = id; openCard(false); show(id); };
    const redraw = (id, focus) => { editor(editing, null, id); document.getElementById(focus)?.focus({ preventScroll: true }); };

    const add = (id, pile) => { deck[pile].push(id); ui.sound("set"); ui.remember(); };
    // Takes one copy out, from the tab on screen if it holds one.
    const takeOut = (id) => {
      const pile = [deck[tab], deck[homeOf(id)], deck.side].find((p) => p.includes(id));
      pile.splice(pile.lastIndexOf(id), 1); ui.sound("draw"); ui.remember();
    };
    const full = (pile) => deck[pile].length >= PILES.find(([key]) => key === pile)[2];
    const canAdd = (id) => C.inDeck(save, id, deck) < Math.min(save.owned[id] ?? 0, C.limitOn(data, list, id));
    // The right button: in the storage it adds a copy (to the Side Deck while that tab is open), in the deck it takes one out.
    const quick = (id, change) => {
      const had = document.activeElement?.closest?.("[data-list]")?.dataset.list;
      change(); editor(editing, null, id);
      if (had) document.querySelector(`[data-list="${had}"] [data-card="${id}"]`)?.focus({ preventScroll: true }); // the keyboard's menu key
    };
    const quickAdd = (id) => { const pile = tab === "side" ? "side" : homeOf(id); quick(id, () => { if (canAdd(id) && !full(pile)) add(id, pile); }); };
    const show = (id) => {
      const have = save.owned[id] ?? 0, used = C.inDeck(save, id, deck), limit = C.limitOn(data, list, id), home = homeOf(id);
      const spare = canAdd(id);
      // Small buttons: -1, +1 to the deck, and +1 to the Side Deck in its own colour.
      const step = (key, text, label, cls, disabled, act) => h("button.act.step", { type: "button", id: key, "data-sound": "", class: cls, disabled, "aria-label": label, title: label, onclick: () => { act(); editor(editing, null, id); refocus(); } }, text);
      ui.read(box, id, h("p.quiet", {}, `${used} in this deck, ${have} owned, ${limit ? `limit ${limit}` : "forbidden"}${limit < 3 ? ` by the ${list.name} list` : ""}.`),
        step("remove", "\u22121", "Take out", "", !used, () => takeOut(id)),
        step("add", "+1", "Add to deck", "main", !spare || full(home), () => add(id, home)),
        step("add-side", "+1", "Add to side", "side", !spare || full("side"), () => add(id, "side")),
        h("button.act.expand", { type: "button", "aria-expanded": String(reading), onclick: () => openCard(!reading) }, reading ? "Less" : "Read"));
    };
    // Where a dragged card can go: a part of the deck, by its tab or the list on show, or back to the storage.
    const targets = (card) => {
      const id = +card.dataset.card, from = card.closest("#spare") ? null : tab, home = homeOf(id);
      if (!from && !canAdd(id)) return [];
      const column = (sel) => document.querySelector(sel).closest(".pile-of");
      const places = (from === null ? [home, "side"] : [from === "side" ? home : "side"]).filter((to) => !full(to)).map((to) => ({
        els: [document.getElementById(`tab-${to}`), to === tab || (!from && to === home && tab !== "side") ? column("#in-deck") : null].filter(Boolean),
        drop: () => { if (from) deck[from].splice(deck[from].lastIndexOf(id), 1); add(id, to); editor(editing, null, id); },
      }));
      if (from) places.push({ els: [column("#spare")], drop: () => { takeOut(id); editor(editing, null, id); } });
      return places;
    };
    // After a change, the keyboard stays with the buttons of the card it changed.
    const refocus = () => document.querySelector(".builder .read-card button:enabled")?.focus({ preventScroll: true });

    // ---- The deck ------------------------------------------------------------------------------
    const tabs = tabBar("Your deck", PILES.map(([key, name]) => [key, `${name} ${deck[key].length}`]), tab, (key) => { tab = key; redraw(chosen, `tab-${key}`); });
    const counts = C.typeCounts(data, deck[tab]);
    const types = h("ul.types", { id: "deck-types", "aria-label": `Cards in your ${tab} deck by type` },
      [["total", "Total", deck[tab].length], ...PILE_TYPES[tab].map(([key, name]) => [key, name, counts[key]])]
        .map(([key, name, n]) => h("li", { "data-type": key }, `${name} `, h("b", {}, n))));
    const inDeck = h("ul.cards.list", { id: "in-deck", "data-list": `deck-${tab}`, "aria-label": `Cards in your ${tab} deck` },
      counted(deck[tab]).map(([id, n]) => ui.tile(id, n, () => pick(id), "", C.limitOn(data, list, id), () => quick(id, () => takeOut(id)))));

    // ---- The storage ---------------------------------------------------------------------------
    const spare = h("ul.cards.list", { id: "spare", "data-list": "spare", "aria-label": "Storage" }), found = h("span.quiet", { "aria-live": "polite" });
    const fill = () => {
      const cards = C.storage(data, save, filters, deck);
      found.textContent = `${cards.length} card${cards.length === 1 ? "" : "s"}`;
      spare.replaceChildren(...cards.map(([id, n]) => ui.tile(id, n, () => pick(id), n ? "" : "used-up", C.limitOn(data, list, id), () => quickAdd(id))));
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
      h("button.act", { type: "button", id: "reverse", "aria-pressed": String(filters.reverse), onclick: () => { filters.reverse = !filters.reverse; spare.scrollTop = 0; redraw(chosen, "reverse"); } }, "Reverse order"),
      button("Reset filters", () => { filters = { ...C.NO_FILTERS }; spare.scrollTop = 0; redraw(chosen, "find"); }));
    const toggle = h("button.act.filter-toggle", { type: "button", "aria-expanded": String(open), onclick: (e) => {
      open = !open; more.classList.toggle("open", open); e.currentTarget.setAttribute("aria-expanded", String(open));
    } }, "Filters");

    const banList = banChoice(data, save, deck, "ban-list", () => { ui.remember(); editor(editing, null, chosen); });
    const problems = faults(data, save, deck);
    const places = [...document.querySelectorAll(".builder [data-list]")].map((l) => [l.dataset.list, l.scrollTop]);
    const rename = nameButton("deck-title", save, editing, () => { ui.remember(); redraw(chosen, "deck-title"); });
    ui.show({ key: "deck-edit", title: `Deck: ${deck.name}`, heading: ["Deck: ", rename], full: true, close: ui.leave, body: [
      ui.warning(),
      h("div.ban-row", {}, banList, problems.length ? h("ul.warn", { role: "alert" }, problems.map((p) => h("li", {}, p))) : null),
      h("div.builder", {}, box,
        h("div.pile-of", {}, tabs, types,
          deck[tab].length ? null : h("p.quiet", {}, "No cards here yet. Choose one in the storage to add it."), inDeck),
        h("div.pile-of", {}, h("div.head-row", {}, h("h2", {}, "Storage"), found),
          h("div.search-row", {}, h("input", { type: "search", id: "find", "aria-label": "Find a card by name or text", placeholder: "Search", value: filters.search, oninput: (e) => set("search", e.target.value) }), toggle),
          more, spare))].filter(Boolean) });
    fill();
    dragCards(inDeck.closest(".builder"), targets);
    // A press anywhere else puts the opened card away.
    inDeck.closest(".panel").addEventListener("pointerdown", (e) => { if (reading && !box.contains(e.target)) openCard(false); }, true);
    const builder = inDeck.closest(".builder");
    new ResizeObserver(() => builder.isConnected && fitColumns(builder, inDeck)).observe(builder);
    fitColumns(builder, inDeck);
    for (const [key, top] of places) { const l = builder.querySelector(`[data-list="${key}"]`); if (l) l.scrollTop = top; }
    // A card is always on show, so its column is never empty.
    chosen ??= counted(deck[tab])[0]?.[0] ?? C.storage(data, save, C.NO_FILTERS, deck)[0]?.[0] ?? null;
    if (chosen) show(chosen);
  };
}
