// The duel screen. It draws what `context.view` allows, and turns clicks into answers for the engine.
import { OcgHintType, OcgResponseType as R, SelectBattleCMDAction as Battle, SelectIdleCMDAction as Idle } from "ocgcore-wasm";
import { Loc, M, Pos, TAKE_BACK, cardKey, declarable, describe, isFaceDown, sumIsValid } from "./engine.js";
import { automatic, bits, dueEffect } from "./bot.js";
import { hostDuel } from "./duel-host.js";
import { attributeName, cardBack, cardNumbers, cardPicture, cardTags, cardText, h, isMonster, logLine, portrait, positionText, raceName, rightClick, stance, stat, prestigeBadge } from "./card-ui.js";
import { icon } from "./icons.js";
import { createStage, moveCue, middleOf, placeOf, IMPACT } from "./motion.js";
import { createSounds } from "./sound.js";
import { aim, grip } from "./drag.js";

const BATTLE = 8, MAIN2 = 256, END = 512;
const PHASES = [[1, "Draw"], [2, "Standby"], [4, "Main 1"], [BATTLE, "Battle"], [MAIN2, "Main 2"], [END, "End turn"]];
const phaseStep = (p) => (p >= 8 && p <= 128 ? BATTLE : p); // the engine splits the Battle Phase into several
const PHASE_KEYS = { [BATTLE]: "Q", [MAIN2]: "W", [END]: "E" }; // the only phases a player can move to
const PHASE_NAMES = { 1: "Draw Phase", 2: "Standby Phase", 4: "Main Phase 1", [BATTLE]: "Battle Phase", [MAIN2]: "Main Phase 2", [END]: "End Phase" };
// The engine names the moment before asking at a turn's own timings, where nothing has happened to respond to.
const MOMENTS = { 20: ["Draw Phase"], 21: ["Standby Phase"], 23: ["Main Phase", "End of"], 25: ["Battle Phase", "End of"], 26: ["End Phase"], 27: ["Draw Phase"], 28: ["Battle Phase", "Start of"], 29: ["Battle Phase", "End of"] };
const SPELL = 2, TRAP = 4, SYNCHRO = 0x2000, EQUIP = 0x40000, FIELD = 0x80000, ATTACK_DIRECTLY = 31, TOKEN = 0x4000; // card types; the number of the engine's question
const PILE = { [Loc.DECK]: ["deck", "Deck"], [Loc.GRAVE]: ["grave", "Graveyard", "Grave"], [Loc.REMOVED]: ["banished", "Banished"], [Loc.EXTRA]: ["extra", "Extra Deck"] };
const FATES = { destroy: "is destroyed", tribute: "is Tributed", discard: "is discarded", banish: "is banished" }; // what the log says
const sum = (list) => list.reduce((a, b) => a + b, 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Resolves to { result: "win" | "loss" | "draw" | "quit" | "stuck" | "blocked" | "error", turns, lp, reason, stopped, record, detail }.
// `first` says whether the player goes first, and is left out to let chance decide. `match` is the score of a
// match, as it stands before this game. Each side's `portrait` is a picture's address; without one that loads, the art of
// its `face` shows, or of its strongest monster.
export async function playDuel({ root, data, you, cpu, settings, openMenu, first, match }) {
  const me = (first ?? Math.random() < 0.5) ? 0 : 1; // the engine always lets player 0 go first
  const nameOf = (c) => (c?.code ? data.cards[c.code]?.name ?? "a card" : "a face-down card");
  const named = (c) => (data.cards[c?.code] ? { code: c.code } : nameOf(c)); // in a log line, a card that can be read
  const who = (p) => (p === me ? "You" : cpu.name);
  const verb = (p, you_, they) => (p === me ? `You ${you_}` : `${cpu.name} ${they}`);
  // Prompt texts sometimes leave gaps for a card and its place.
  const text = (desc, c) => {
    let i = 0;
    return describe(data, desc).replace(/%ls/g, () => (i++ ? data.system[c?.location === Loc.HAND ? 1001 : c?.location === Loc.MZONE ? 1002
      : c?.location === Loc.SZONE ? 1003 : c?.location === Loc.GRAVE ? 1004 : 1000] : nameOf(c)));
  };

  const compact = matchMedia("(max-width: 899px), (max-height: 500px)"); // no room for card details: a tap opens them
  let view = null, prompt = null, selected = null, openPile = null, quitting = false, stuck = false, winReason = null, matchKill = false, skipWait = null;
  let hurry = false; // the player is skipping ahead, until the game next needs them
  // Cards an effect has just shown that are still to be put on the table. A choice among them that follows is made on
  // that same screen; anything else first waits for the player to have read them.
  let shown = null; // { cards, line }
  const log = [], seen = new Map(); // `seen`: cards in the opponent's hand that an effect has shown us

  const board = h("div.board"), hand = h("div.hand"), rivalHand = h("div.rival-hand"), info = h("section.info", { "aria-label": "Card details" });
  // Nothing is written under the player's hand. A question shows over the board (`popup`); a choice made on the
  // table has its line over the computer's hand (`bar`). `status` says either to screen readers.
  const status = h("p.status.unseen", { "aria-live": "polite" }), bar = h("div.prompt"), history = h("ol.log", { "aria-label": "Duel log", tabindex: 0 });
  const callout = h("button.callout", { type: "button", hidden: true, onclick: () => skipWait?.() });
  const popup = h("div.ask"); // a question that holds up the game, over the middle of the board
  const banner = h("button.banner", { type: "button", hidden: true, onclick: () => skipWait?.() }); // the phase that begins, in the same place
  const seats = [h("div.seat.rival"), h("div.seat.you")], phases = h("nav.phases", { "aria-label": "Phases" }), stage = createStage({ settings });
  // Made once, so that they don't load again each time the life points are drawn.
  const portraits = [cpu, you].map((p) => portrait(p.face ?? p.stars?.[0] ?? data.cards[p.deck.main[0]], p.portrait));
  const near = h("div.near.drop-menu", { role: "group", "aria-label": "Choices for this card" }); // buttons that belong to one card, shown beside it
  // Hidden until the engine's first word: an empty table is a different shape, and would jump as it filled.
  const screen = h("main.duel.opening", {},
    info,
    h("div.table", {}, h("header.top", {}, h("h1", {}, `${you.name} against ${cpu.name}${match ? `. Game ${match.game}, ${match.wins[0]} to ${match.wins[1]}` : ""}`), h("button.plain", { type: "button", id: "menu", "data-sound": "menu", onclick: () => openMenu({ log, surrender, match, record: duel.record }) }, "Menu")),
      h("div.arena", {}, seats[0], rivalHand, callout, h("div.overhead", {}, bar), board, seats[1], phases, popup, banner), status), hand, h("aside.story", {}, h("h2.log-title", {}, "Duel log"), history), near, stage.layer);
  root.replaceChildren(screen);

  // ---- Drawing -------------------------------------------------------------------------------
  const lookup = (c) => {
    const side = c.controller === me ? view.me : view.opp;
    const zone = { [Loc.MZONE]: side.monsters, [Loc.SZONE]: side.spells, [Loc.HAND]: side.hand, [Loc.GRAVE]: side.grave, [Loc.REMOVED]: side.banished, [Loc.EXTRA]: side.extra }[c.location];
    return zone?.[c.sequence] ?? null;
  };
  // Prompts name every card, even ones this player may not see. Only pass on what the view allows.
  const visible = (c) => {
    const now = lookup(c);
    if (now) return now.hidden && seen.has(cardKey(c)) ? { ...now, code: seen.get(cardKey(c)) } : now;
    // The engine only offers cards from the other Deck or Extra Deck to an effect that lets this player look at them.
    const open = c.controller === me || c.location === Loc.GRAVE || c.location === Loc.REMOVED || c.location === Loc.DECK || c.location === Loc.EXTRA;
    return open ? { ...c, position: Pos.FACEUP_ATTACK } : { ...c, code: 0 };
  };
  const place = (c) => {
    const owner = c.controller === me ? "your" : `${cpu.name}'s`;
    if (c.location === Loc.HAND) return `${owner} hand`;
    if (c.location === Loc.MZONE) return `${owner} field, ${positionText(c)}`;
    if (c.location === Loc.SZONE) return `${owner} field${isFaceDown(c.position) ? ", face-down" : ""}`;
    return `${owner} ${PILE[c.location]?.[1] ?? "Deck"}`;
  };

  // `offered`: the card is laid out for a choice, and is dimmed if it can't be the one.
  function cardButton(c, { showStats = false, offered = false } = {}) {
    const key = cardKey(c), acts = prompt?.actions?.get(key), pickable = prompt?.pick?.items.some((x) => x.key === key), picked = prompt?.pick?.chosen.has(key);
    const d = c.code ? data.cards[c.code] : null, monster = showStats && d && isMonster(d);
    const drags = acts?.some((a) => canDrag(a, c));
    const label = [nameOf(c), monster ? `${stat(c.atk)} attack, ${stat(c.def)} defense` : "", c.turns ? turnText(c.turns) : "", place(c), acts || pickable ? (picked ? "chosen" : "available") : ""].filter(Boolean).join(", ");
    const counters = Object.values(c.counters ?? {}).reduce((a, x) => a + (typeof x === "number" ? x : x?.count ?? 0), 0);
    return h("button.card", {
      type: "button", "data-key": key, "aria-label": label, "aria-pressed": pickable ? String(!!picked) : undefined,
      class: `${acts || pickable ? "can" : ""} ${prompt?.lit?.has(key) ? "answers" : ""} ${drags ? "drags" : ""} ${ghost?.key === key ? "lifted" : ""} ${stage.isAway(key) ? "away" : ""} ${picked ? "picked" : ""} ${offered && !pickable ? "out" : ""} ${selected === key ? "selected" : ""} ${c.location === Loc.MZONE && c.position & Pos.DEFENSE ? "defense" : ""}`,
      onclick: () => tapCard(key), onmouseenter: () => { if (!drag?.moving && !menu && !compact.matches) showInfo(c); }, onfocus: (e) => { if (!compact.matches && e.target.matches(":focus-visible")) showInfo(c); },
    }, cardPicture(data, c), monster && !isFaceDown(c.position) ? h("span.stats", {}, h("b", { class: c.position & Pos.ATTACK ? "on" : "" }, `${stat(c.atk)}`), h("b", { class: c.position & Pos.DEFENSE ? "on" : "" }, `${stat(c.def)}`)) : null,
    counters ? h("span.counters", {}, `${counters}`) : null,
    c.turns ? h("span.turns", {}, turnBadge(c.turns)) : null);
  }
  function pileButton(controller, location, list, count) {
    const [id, label, short] = PILE[location], owner = controller === me ? "Your" : `${cpu.name}'s`;
    const active = list.some((c) => c && (prompt?.actions?.has(cardKey(c)) || prompt?.pick?.items.some((x) => x.key === cardKey(c))));
    const top = location === Loc.GRAVE || location === Loc.REMOVED ? list.filter(Boolean).at(-1) : null, answers = list.some((c) => c && prompt?.lit?.has(cardKey(c)));
    return h("button.pile", { type: "button", onmouseenter: () => { if (top && !drag?.moving && !menu && !compact.matches) showInfo(top); }, "data-key": `${id}-${controller}`, "data-pile": `${controller}-${location}`, class: `${facing(controller)} ${active ? "can" : ""} ${answers ? "answers" : ""}`, disabled: !list.length,
      "aria-label": `${owner} ${label}, ${plural(count, "card")}${active ? ", available" : ""}`,
      onclick: () => { openPile = openPile?.key === `${controller}-${location}` ? null : { key: `${controller}-${location}`, controller, location }; draw(); } },
    top?.code ? cardPicture(data, top) : top || (location === Loc.EXTRA && count) ? h("span.back") : null, h("span.count", {}, `${short ?? label.split(" ")[0]} ${count}`));
  }
  // The computer's side of the board is marked, so its cards are drawn facing it.
  const facing = (controller) => (controller === me ? "" : "theirs");
  // Some monsters can be Special Summoned from the Deck. While one can, your Deck opens like a pile and shows those, one of each.
  const inDeck = () => [...new Map([...(prompt?.actions ?? [])].map(([key, acts]) => ({ ...keyed(key), code: acts[0].code, position: Pos.FACEUP_ATTACK }))
    .filter((c) => c.location === Loc.DECK && c.controller === me).map((c) => [c.code, c])).values()];
  const deckPile = (controller, count) => {
    const open = controller === me && inDeck().length > 0, label = `${controller === me ? "Your" : `${cpu.name}'s`} deck, ${plural(count, "card")}`;
    return h(open ? "button.pile" : "div.pile", { class: `${facing(controller)} ${open ? "can" : ""}`, "data-pile": `${controller}-${Loc.DECK}`, "aria-label": open ? `${label}, available` : label,
      ...(open ? { type: "button", onclick: () => { openPile = openPile?.key === `${controller}-${Loc.DECK}` ? null : { key: `${controller}-${Loc.DECK}`, controller, location: Loc.DECK }; draw(); } } : { role: "img" }) },
    count ? h("span.back") : null, h("span.count", {}, `Deck ${count}`));
  };
  const zone = (c, controller, location, sequence, label = "") => h("div.zone", { class: `${facing(controller)} ${label ? "field" : ""}`, "data-zone": `${controller}-${location}-${sequence}` }, c ? cardButton(c, { showStats: location === Loc.MZONE }) : label ? h("span.count", {}, label) : null);

  function draw() {
    if (!view) return;
    screen.classList.remove("opening");
    const focus = document.activeElement?.closest?.("[data-key]")?.dataset.key ?? null, inScreen = screen.contains(document.activeElement);
    const { me: a, opp: b } = view, rival = 1 - me, five = [0, 1, 2, 3, 4], flip = [4, 3, 2, 1, 0];
    screen.classList.toggle("your-turn", view.turnPlayer === me);
    [[rival, b, cpu.name, `${cpu.name} has`], [me, a, "You", "You have"]].forEach(([p, side, name, has], i) => seats[i].replaceChildren(
      h("div.lp", { "data-lp": p, role: "group", "aria-label": `${has} ${side.lp} life points` }, portraits[i], h("span.who", {}, name, p === me ? prestigeBadge(you.prestige) : null), h("strong", {}, `${side.lp}`)),
      pileButton(p, Loc.REMOVED, side.banished, side.banished.length))); // its own zone, off the board, there even while empty
    drawPhases();
    board.replaceChildren(
      deckPile(rival, b.deck), ...flip.map((i) => zone(b.spells[i], rival, Loc.SZONE, i)), pileButton(rival, Loc.EXTRA, [], b.extraCount),
      pileButton(rival, Loc.GRAVE, b.grave, b.grave.length), ...flip.map((i) => zone(b.monsters[i], rival, Loc.MZONE, i)), zone(b.spells[5], rival, Loc.SZONE, 5, "Field"),
      h("div.divide"),
      zone(a.spells[5], me, Loc.SZONE, 5, "Field"), ...five.map((i) => zone(a.monsters[i], me, Loc.MZONE, i)), pileButton(me, Loc.GRAVE, a.grave, a.grave.length),
      pileButton(me, Loc.EXTRA, a.extra.filter(Boolean), a.extraCount), ...five.map((i) => zone(a.spells[i], me, Loc.SZONE, i)), deckPile(me, a.deck));
    hand.replaceChildren(...a.hand.filter(Boolean).map((c) => cardButton(c)));
    rivalHand.replaceChildren(...b.hand.filter(Boolean).map((c) => (c.code || prompt?.pick?.items.some((x) => x.key === cardKey(c)) ? cardButton(visible(c)) : h("span.slot", { "data-key": cardKey(c) }, h("span.back")))));
    rivalHand.setAttribute("aria-label", `${cpu.name} holds ${plural(b.hand.length, "card")}`); rivalHand.setAttribute("role", "group");
    drawPrompts();
    if (focus) screen.querySelector(`button[data-key="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
    if (inScreen && !screen.contains(document.activeElement)) (near.querySelector("button") ?? popup.querySelector("button.act, input") ?? bar.querySelector("button") ?? screen.querySelector(".can") ?? phases.querySelector("button:enabled"))?.focus({ preventScroll: true });
  }

  const turnBadge = ({ count, total }) => (total ? `${count}/${total}` : `${count}`);
  const turnText = ({ count, total }) => (total ? `turn ${count} of ${total}` : plural(count, "turn"));
  // An effect can go on counting after its card has left the field. Those are listed under the phases.
  function lingering() {
    const cards = [view.me, view.opp].flatMap((s) => [...s.grave, ...s.banished]).filter((c) => c?.turns);
    return cards.length ? h("ul.lingering", { "aria-label": "Effects still counting turns" }, ...cards.map((c) => h("li", {},
      h("button", { type: "button", class: c.controller === me ? "" : "theirs", "data-key": `turns-${cardKey(c)}`, "aria-label": `${nameOf(c)}, ${turnText(c.turns)}, ${place(c)}`,
        onclick: () => showInfo(c), onmouseenter: () => { if (!drag?.moving && !menu && !compact.matches) showInfo(c); } },
      h("span", {}, nameOf(c)), h("b", {}, turnBadge(c.turns)))))) : null;
  }

  // Every phase of the turn, top to bottom. The ones the player can move to now are buttons that work.
  function drawPhases() {
    const now = phaseStep(view.phase), yours = view.turnPlayer === me;
    phases.classList.toggle("rival", !yours);
    phases.replaceChildren(h("p", {}, h("b", {}, !view.turn ? "Dealing" : yours ? "Your turn" : `${cpu.name}'s turn`), view.turn ? h("span", {}, `Turn ${view.turn}`) : null),
      ...PHASES.map(([p, name]) => h("button.phase", { type: "button", "data-key": `phase-${p}`, disabled: !prompt?.phases?.[p], "aria-current": p === now ? "step" : undefined, onclick: () => prompt?.phases?.[p]?.() }, name)),
      ...[lingering()].filter(Boolean));
  }

  function showInfo(c) {
    info.classList.toggle("empty", !c);
    const close = h("button.plain.close", { type: "button", "aria-label": "Close card details", onclick: () => { showInfo(null); placeNear(); } }, "Close");
    if (!c?.code) { info.replaceChildren(h("div.picture", {}, h("span.blank")), ...(c ? [h("p.words.quiet", {}, "Face-down card"), close] : [])); return; }
    const d = data.cards[c.code], live = c.location === Loc.MZONE;
    info.replaceChildren(h("div.picture", {}, cardPicture(data, { code: c.code })), h("div.words", {}, h("div.title", {}, h("h2", {}, d.name), cardTags(data, d)),
      cardNumbers(d, live ? c : d),
      c.turns ? h("p.counting", {}, `Turn counter: ${c.turns.total ? `${c.turns.count} of ${c.turns.total}` : c.turns.count}`) : null,
      cardText(d, { tabindex: 0 })),
      close);
  }

  // `sign` is the name of an icon, or a picture to put above the label.
  const button = (label, act, cls = "", sign = null) => h("button.act", { type: "button", class: cls, onclick: act }, typeof sign === "string" ? icon(sign) : sign, label);
  const actionButton = (a, run, cls) => button(a.label, run, cls, a.stands ? stance(data, a.code, a.stands) : a.icon);
  function drawPrompts() {
    const scrolled = popup.querySelector(".strip")?.scrollTop ?? 0;
    near.replaceChildren(); near.anchor = null; popup.replaceChildren(); bar.replaceChildren();
    const box = (...parts) => popup.replaceChildren(h("div.box", { role: "dialog", "aria-labelledby": "question" }, ...parts));
    if (stuck) { // the engine has stopped talking to us
      status.textContent = "The duel has stopped responding. You can wait, or end it.";
      box(h("p", { id: "question" }, status.textContent), h("div.buttons", {}, button("End this duel", () => leave("stuck"), "main")));
      return;
    }
    const side = openPile && (openPile.controller === me ? view.me : view.opp);
    const pile = side && (openPile.location === Loc.DECK ? inDeck() : side[{ [Loc.GRAVE]: "grave", [Loc.REMOVED]: "banished", [Loc.EXTRA]: "extra" }[openPile.location]].filter(Boolean).reverse());
    const laid = pile ?? prompt?.strip, p = prompt?.pick; // cards to show in the popup
    const message = openPile ? `${openPile.controller === me ? "Your" : `${cpu.name}'s`} ${PILE[openPile.location][1]}` : prompt?.message() ?? "";
    status.textContent = message;
    const acts = menu ? null : prompt?.actions?.get(selected); // a dropped card shows its choices where it was dropped
    const others = (prompt?.buttons ?? []).map((b) => button(b.label, b.act, b.main ? "main" : "", b.sign)), beside = [];
    let anchor = null, rest = others; // `rest`: the buttons that don't sit beside a card
    if (acts) {
      anchor = selected;
      beside.push(...acts.map((a, i) => actionButton(a, a.act, i ? "" : "main")), h("button.act.cancel", { type: "button", "aria-label": "Cancel", onclick: unselect }, icon("cancel")));
      if (!prompt.popup) rest = [];
    } else if (p?.chosen.size && (p.instant || p.valid([...p.chosen].map((k) => p.items.findIndex((x) => x.key === k))))) {
      anchor = [...p.chosen].at(-1); // the last card picked
      if (!p.instant) beside.push(button(p.confirm ?? "Confirm", () => p.done([...p.chosen]), "main"));
      beside.push(...others);
      rest = [];
    }
    // The popup is for what can't be done on the table: questions, lists of cards, and a pile being looked through.
    const asking = prompt && !prompt.hidden && !prompt.plain && !prompt.choosing && (prompt.popup || !prompt.pick);
    const modal = openPile || asking || Boolean(prompt?.strip && !prompt.hidden);
    if (prompt?.popup && prompt.choosing) rest = others.slice(1); // all but "Respond"
    if (prompt?.popup && (prompt.choosing || prompt.hidden)) rest = [...rest, prompt.choosing && !prompt.forced ? button("Back", () => peek(false), "show") : button("Show the question", () => peek(false), prompt.choosing ? "show" : "main show")];
    else if (prompt?.hidden) rest = [button("Show the question", () => peek(false), "main show")];
    if (selected || openPile) delete prompt?.next; // something else was begun instead
    if (prompt?.next) { // the right button asked: No is the answer already chosen
      const { next } = prompt, no = button("No", () => { delete prompt.next; drawPrompts(); }, "main");
      no.dataset.key = "stay";
      box(h("p", { id: "question" }, next === END ? "End your turn?" : `Go to ${PHASE_NAMES[next]}?`), h("div.buttons", {}, button("Yes", () => prompt.phases[next]()), no));
    } else if (modal) {
      box(h("p", { id: "question" }, message),
        prompt?.popup && asking && prompt.cards.length ? h("div.asked", {}, prompt.cards.map(askedCard)) : null,
        laid ? h("div.strip", { role: "group", "aria-label": openPile ? PILE[openPile.location][1] : "Choices" }, laid.map((c) => cardButton(c, { offered: !openPile && Boolean(p) }))) : null,
        openPile ? null : prompt.extra,
        h("div.buttons", {}, openPile ? button("Close pile", () => { openPile = null; draw(); }, "main") : rest),
        openPile ? null : h("button.plain.to-board", { type: "button", onclick: () => peek(true) }, "Look at the board"));
      const strip = popup.querySelector(".strip");
      if (strip) strip.scrollTop = scrolled;
    } else if (prompt && !prompt.plain && (message || rest.length)) bar.replaceChildren(h("p", {}, message), ...rest);
    if (anchor && beside.length) { near.anchor = anchor; near.replaceChildren(...beside); placeNear(); }
    numberChoices();
  }
  // The number keys press the choices in front, in the order they are read: what a card can do if one is chosen,
  // otherwise the cards and buttons of the question. Escape is the key for Cancel on a card. A phase that can be
  // moved to always has the same letter.
  const hotkey = (el, key) => { el.dataset.hotkey = key; el.setAttribute("aria-keyshortcuts", key); };
  function numberChoices() {
    for (const el of screen.querySelectorAll("[data-hotkey]")) { delete el.dataset.hotkey; el.removeAttribute("aria-keyshortcuts"); }
    for (const [p, key] of Object.entries(PHASE_KEYS)) { const el = phases.querySelector(`[data-key="phase-${p}"]:enabled`); if (el) hotkey(el, key); }
    const card = menu ?? (near.querySelector(".cancel") ? near : null);
    // Once the player has said they respond, the lit cards are the choices, wherever they are.
    const all = card ? card.querySelectorAll(".act:not(.cancel)") : [...(prompt?.choosing ? screen.querySelectorAll(".card.answers") : []), ...popup.querySelectorAll(prompt?.choosing ? ".act" : ".strip .card:not(.out), .act"), ...bar.querySelectorAll(".act"), ...near.querySelectorAll(".act")];
    [...all].slice(0, 10).forEach((el, i) => hotkey(el, `${(i + 1) % 10}`));
  }
  // A card the question is about. Choosing it only shows its details, so that reading it can't activate it.
  function askedCard(c) {
    const read = () => showInfo(c);
    return h("button.card", { type: "button", "aria-label": `${nameOf(c)}, ${place(c)}: card details`, onclick: read, onmouseenter: () => { if (!compact.matches) read(); } }, cardPicture(data, c));
  }
  // Puts the popup away to look over the board, or brings it back. The question stays open.
  function peek(hidden) {
    prompt.hidden = hidden;
    if (!hidden && prompt.choosing) { prompt.choosing = false; prompt.strip = null; selected = openPile = null; }
    draw();
    screen.querySelector(hidden ? ".prompt .show" : ".ask .to-board")?.focus({ preventScroll: true });
  }
  // The player will respond: the popup makes way, and they choose one of the lit cards, even when there is only
  // one, so that they can still go back. Cards that are neither on the field nor in the hand are laid out to be
  // chosen. An effect that has to be used is different: with one card there is nothing to decide.
  function respond(cards) {
    const lone = prompt.forced && prompt.lit.size === 1 ? [...prompt.lit][0] : null, only = lone && prompt.actions.get(lone);
    if (!settings.confirmTargets && only?.length === 1) return only[0].act();
    const loose = cards.filter((c) => !(c.location & (Loc.HAND | Loc.MZONE | Loc.SZONE)));
    prompt.choosing = true; prompt.strip = loose.length ? loose : null;
    selected = lone; // its buttons are ready beside it
    if (selected && !compact.matches) showInfo(cards[0]);
    draw();
    (near.querySelector("button") ?? screen.querySelector("button.card.answers"))?.focus({ preventScroll: true });
  }
  const cardAt = (key) => popup.querySelector(`.card[data-key="${key}"]`) ?? screen.querySelector(`.card[data-key="${key}"]`);
  // Beside the card, on the side away from the middle of the board, so the other cards stay free to choose. Where the
  // line over the computer's hand is in the way, as it is for the computer's Spells and Traps, on the other side.
  function placeNear() {
    const el = near.anchor && cardAt(near.anchor);
    if (!el) return;
    const q = (el.querySelector(".face, .back") ?? el).getBoundingClientRect(), tall = near.offsetHeight, wide = near.offsetWidth, [controller, location] = near.anchor.split("-").map(Number);
    const over = popup.contains(el) || (location === Loc.HAND ? controller === me : controller !== me), line = bar.getBoundingClientRect(); // all zeros while there is no line
    const above = over && !(q.top - tall - 8 < line.bottom && q.top - 8 > line.top), top = above ? q.top - tall - 8 : Math.max(q.bottom, line.bottom) + 8;
    const side = phases.getBoundingClientRect(), y = Math.max(8, Math.min(top, innerHeight - tall - 8)), room = y < side.bottom && y + tall > side.top && q.x < side.left ? side.left + 2 : innerWidth; // never over the phases
    // Beside open card details, or under them where they span the window, never over them.
    const open = compact.matches && !info.classList.contains("empty") ? info.getBoundingClientRect() : null, across = open && open.width >= innerWidth - 1;
    near.style.left = `${Math.max((open && !across ? open.right : 0) + 8, Math.min(q.x + q.width / 2 - wide / 2, room - wide - 8))}px`;
    near.style.top = `${across ? Math.max(y, open.bottom + 8) : y}px`;
  }

  function tapCard(key) {
    const item = prompt?.pick?.items.find((x) => x.key === key);
    const [controller, location, sequence] = key.split("-").map(Number);
    showInfo(item?.card ?? prompt?.strip?.find((c) => cardKey(c) === key) ?? inDeck().find((c) => cardKey(c) === key) ?? visible({ controller, location, sequence }));
    if (item) {
      const p = prompt.pick;
      if (p.instant) return p.done([key]);
      if (p.chosen.has(key)) p.chosen.delete(key);
      else {
        if (p.max === 1) p.chosen.clear();
        if (p.chosen.size < p.max) p.chosen.add(key);
        if (p.full([...p.chosen])) return p.done([...p.chosen]);
      }
    } else if (!settings.confirmTargets && prompt?.choosing && prompt.actions.get(key)?.length === 1) {
      return prompt.actions.get(key)[0].act(); // they have said they respond, and this card can only do one thing
    } else {
      selected = selected === key ? null : key;
      if (!selected && compact.matches) showInfo(null);
    }
    draw();
    placeNear();
  }

  // ---- Dragging ------------------------------------------------------------------------------
  // A drag gives the same answers as choosing the card and pressing a button. `plan` keeps where it was dropped,
  // to answer the engine's next questions (which zone, which Tribute, which target) without asking the player.
  let drag = null, ghost = null, menu = null, plan = null, swallow = false;
  const canDrag = (a, c) => a.kind === "attack" || a.kind === "activate" && Boolean(data.cards[c.code]?.type & EQUIP) || c.location === Loc.HAND && Boolean(a.kind);

  // Places this card can be dropped: { el, acts, plan, now }. `now` means the place already says what the player wants.
  function dropsFor(key) {
    const acts = prompt?.actions?.get(key) ?? [], c = visible(keyed(key)), d = data.cards[c.code], out = [];
    if (!d) return out;
    const at = (p, location, i) => screen.querySelector(`[data-zone="${p}-${location}-${i}"]`), five = [0, 1, 2, 3, 4];
    const attack = acts.find((a) => a.kind === "attack");
    if (attack) {
      const open = !view.opp.monsters.some(Boolean), direct = { attack: true, direct: true };
      five.forEach((i) => { const t = view.opp.monsters[i]; if (t || open) out.push({ el: at(1 - me, Loc.MZONE, i), acts: [attack], now: true, plan: t ? { attack: true, target: cardKey(t) } : direct }); });
      if (open || attack.direct) out.push({ el: seats[0].querySelector(".lp"), acts: [attack], now: true, plan: direct });
      return out;
    }
    if (isMonster(d)) {
      if (c.location === Loc.HAND) five.forEach((i) => {
        const here = view.me.monsters[i], fits = here ? acts.filter((a) => a.kind === "special" || a.kind === "summon" && d.level > 4) : acts;
        if (fits.length) out.push({ el: at(me, Loc.MZONE, i), acts: fits, plan: { place: [Loc.MZONE, i], tribute: here ? cardKey(here) : null } });
      });
      return out;
    }
    if (c.location === Loc.HAND && d.type & FIELD) { // it has one zone to go to, so a drop on any Spell zone means that one
      for (const i of [5, ...five]) out.push({ el: at(me, Loc.SZONE, 5), hit: at(me, Loc.SZONE, i), acts, plan: { place: [Loc.SZONE, 5] } });
    } else if (c.location === Loc.HAND) five.forEach((i) => { if (!view.me.spells[i]) out.push({ el: at(me, Loc.SZONE, i), acts, plan: { place: [Loc.SZONE, i] } }); });
    const equip = d.type & EQUIP && acts.filter((a) => a.kind === "activate");
    if (equip?.length) for (const t of [...view.me.monsters, ...view.opp.monsters]) if (t && !isFaceDown(t.position)) out.push({ el: at(t.controller, Loc.MZONE, t.sequence), acts: equip, now: equip.length === 1, plan: { target: cardKey(t) } });
    return out;
  }

  // The answer the player already gave by dropping a card in a certain place, if it fits the question.
  function planned(m) {
    const type = m.type, among = (key) => (key ? m.selects.findIndex((c) => cardKey(c) === key) : -1);
    if (type === M.SELECT_IDLECMD || type === M.SELECT_BATTLECMD) plan = null;
    if (!plan) return null;
    if (type === M.SELECT_PLACE && plan.place && m.count === 1) {
      const [location, sequence] = plan.place;
      plan.place = null;
      return (m.field_mask >>> ((location === Loc.SZONE ? 8 : 0) + sequence)) & 1 ? null : { type: R.SELECT_PLACE, places: [{ player: m.player, location, sequence }] };
    }
    if (type === M.SELECT_TRIBUTE) { const i = among(plan.tribute); return i >= 0 && m.selects[i].release_param >= m.min ? { type: R.SELECT_TRIBUTE, indicies: [i] } : null; }
    if (type === M.SELECT_CARD && m.min <= 1 && m.max === 1) { const i = among(plan.target); if (i < 0) return null; plan.target = null; return { type: R.SELECT_CARD, indicies: [i] }; }
    if (type === M.SELECT_YESNO && plan.attack && Number(m.description) === ATTACK_DIRECTLY) return { type: R.SELECT_YESNO, yes: Boolean(plan.direct) };
    return null;
  }

  function dropGhost() { ghost?.el.remove(); ghost = null; for (const el of screen.querySelectorAll(".lifted")) el.classList.remove("lifted"); }
  function closeMenu() { menu?.remove(); menu = null; }
  const moveGhost = (x, y) => { ghost.el.style.translate = `${x}px ${y}px`; };
  const showSigns = (acts) => ghost.el.lastElementChild.replaceChildren(...[...new Set(acts.map((a) => a.icon))].map((name) => h("span.sign", {}, icon(name)))); // what the card can do here
  const nearest = (x, y) => aim(drag.drops, (t) => (t.hit ?? t.el).getBoundingClientRect(), [x, y], drag.held, [drag.el, ...[drag.el.closest(".hand")].filter(Boolean)]);
  const carry = (x, y) => moveGhost(x - drag.held[0], y - drag.held[1]);
  function press(e) {
    if (compact.matches && !info.contains(e.target)) showInfo(null); // a press anywhere else puts the details away
    if (menu && !menu.contains(e.target)) { // leave the page's elements alone, so that this press can still become a click
      closeMenu(); dropGhost(); selected = null;
      for (const el of screen.querySelectorAll(".card.selected")) el.classList.remove("selected");
      if (!popup.contains(e.target) && !bar.contains(e.target) && !near.contains(e.target)) drawPrompts();
    }
    if (prompt?.next && e.button === 0 && !popup.contains(e.target)) { delete prompt.next; drawPrompts(); }
    const el = e.target.closest?.(".card.drags");
    if (el && !drag && e.button === 0 && e.isPrimary) drag = { el, key: el.dataset.key, id: e.pointerId, x: e.clientX, y: e.clientY, slack: e.pointerType === "mouse" ? 5 : 9, held: grip(el.firstElementChild, e.clientX, e.clientY) };
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.pointerType === "mouse" && !e.buttons) return cancelDrag();
    if (!drag.moving) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < drag.slack) return;
      drag.drops = dropsFor(drag.key);
      if (!drag.drops.length) { drag = null; return; }
      drag.moving = true;
      const c = visible(keyed(drag.key)), pic = drag.el.firstElementChild, width = pic.offsetWidth;
      showInfo(compact.matches ? null : c); // the details would cover the places to drop on
      ghost = { key: drag.key, el: h("div.ghost", {}, cardPicture(data, { code: c.code }), h("span.signs")) };
      ghost.el.style.setProperty("--w", `${width}px`);
      stage.layer.append(ghost.el);
      showSigns(prompt.actions.get(drag.key).filter((a) => canDrag(a, c)));
      drag.el.classList.add("lifted");
      drag.drops.forEach((t) => t.el.classList.add("drop"));
    }
    carry(e.clientX, e.clientY);
    const over = nearest(e.clientX, e.clientY);
    if (over?.el !== drag.over?.el) { drag.over?.el.classList.remove("over"); over?.el.classList.add("over"); drag.over = over; if (over) showSigns(over.acts); }
  }
  const unmark = (d) => d.drops?.forEach((t) => t.el.classList.remove("drop", "over"));
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moving) { drag = null; return; }
    const d = drag, t = nearest(e.clientX, e.clientY);
    if (!t) return cancelDrag(true);
    drag = null; unmark(d);
    swallow = true; setTimeout(() => { swallow = false; }, 0); // the click that ends a drag is not a choice
    if (t.now || !settings.confirmTargets && t.acts.length === 1) { dropGhost(); return t.acts[0].play(t.plan); }
    const q = t.el.getBoundingClientRect(), choose = (a) => { closeMenu(); a.play(t.plan); };
    moveGhost(q.x + q.width / 2, q.y + q.height / 2);
    selected = d.key;
    showSigns([]);
    menu = h("div.drop-menu", { role: "group", "aria-label": "What to do with this card" }, t.acts.map((a, i) => actionButton(a, () => choose(a), i ? "" : "main")),
      h("button.act.cancel", { type: "button", "aria-label": "Cancel", onclick: unselect }, icon("cancel")));
    screen.append(menu); // on top of the card
    const fit = (v, size, room) => Math.max(8, Math.min(v - size / 2, room - size - 8));
    menu.style.left = `${fit(q.x + q.width / 2, menu.offsetWidth, innerWidth)}px`;
    menu.style.top = `${fit(q.y + q.height / 2, menu.offsetHeight, innerHeight)}px`;
    draw();
  }
  function cancelDrag(slide = false) {
    if (!drag) return;
    const d = drag; drag = null; unmark(d);
    if (!d.moving) return;
    if (slide) { swallow = true; setTimeout(() => { swallow = false; }, 0); }
    const g = ghost.el, home = d.el.getBoundingClientRect();
    if (!slide || still.matches) return dropGhost();
    g.animate([{ translate: g.style.translate }, { translate: `${home.x + home.width / 2}px ${home.y + home.height / 2}px` }], { duration: 160, easing: "ease-out" }).finished.catch(() => {}).then(() => { if (ghost?.el === g) dropGhost(); else g.remove(); });
  }
  function unselect() { closeMenu(); dropGhost(); selected = null; openPile = null; showInfo(null); draw(); }

  // ---- Questions -----------------------------------------------------------------------------
  let before = null; // the log as it stood at the last question that nothing could be taken back from
  // Back to that question, as if nothing after it had happened. The engine undoes the rest.
  function takeBack() {
    log.length = before.lines;
    while (history.children.length > before.lines) history.lastChild.remove();
    ({ lastEvent, source } = before);
    plan = null;
  }
  // Whether this question is a choice among the cards just shown.
  const choosesShown = (m) => {
    const list = { [M.SELECT_CARD]: m.selects, [M.SELECT_TRIBUTE]: m.selects, [M.SELECT_SUM]: m.selects, [M.SELECT_UNSELECT_CARD]: m.select_cards }[m.type];
    const keys = new Set(shown?.cards.map(cardKey));
    return Boolean(list?.length) && list.every((c) => keys.has(cardKey(c)));
  };
  function ask(m, ctx) {
    view = ctx.view;
    // "Add one of these?" is asked with the cards in front of the player, and the choice among them comes after.
    const about = shown && (m.type === M.SELECT_YESNO || m.type === M.SELECT_EFFECTYN), among = shown && choosesShown(m);
    if (shown && !about && !among) return readShown().then(() => ask(m, ctx));
    if (!ctx.back) before = { lines: log.length, lastEvent, source };
    // Cards on show are never answered for the player: they are there to be seen.
    const known = ctx.retries || among ? null : planned(m);
    if (known) return known;
    const only = !settings.confirmTargets && !ctx.retries && !among && forcedAnswer(m);
    if (only) return only;
    const due = m.type === M.SELECT_CHAIN && !ctx.retries ? dueEffect(m, data, settings.askAlways) : null;
    if (due !== null) return { type: R.SELECT_CHAIN, index: due };
    if (m.type === M.SELECT_CHAIN && !m.forced && (!m.selects.length || (!m.spe_count && !settings.askAlways))) return { type: R.SELECT_CHAIN, index: null };
    return new Promise((resolve) => {
      const reply = (answer) => { closeMenu(); prompt = null; selected = null; openPile = null; if (compact.matches) showInfo(null); draw(); resolve(answer); };
      const refused = ctx.retries ? "That choice isn't allowed. Try another. " : "";
      prompt = question(m, ctx, reply);
      if (!prompt) return resolve(automatic(m));
      if (about || among) prompt.strip = shown.cards;
      if (among) shown = null;
      hurry = false; prompt.asked = performance.now();
      // Asked whether to respond.
      if (!ctx.retries && !ctx.back && (m.type === M.SELECT_EFFECTYN || m.type === M.SELECT_CHAIN && !m.forced)) sounds.play("question");
      dropGhost();
      if (prompt.popup) { closeMenu(); selected = openPile = null; } // nothing chosen earlier may lie over the popup
      const message = prompt.message;
      prompt.message = () => refused + message();
      prompt.buttons ??= [];
      if (ctx.back) { // still choosing what goes with a response: all of it can be taken back
        prompt.takeBack = () => { takeBack(); reply(TAKE_BACK); };
        prompt.buttons = [...prompt.buttons.filter((b) => b.label !== "Cancel"), { label: "Back", act: prompt.takeBack }]; // Back does what Cancel would, and more
      }
      draw();
      if (!settings.confirmTargets && !ctx.retries && m.type === M.SELECT_CHAIN && m.forced) respond(prompt.lit.cards); // only one thing to press: "Choose a card"
    });
  }

  // A question with only one possible answer, and no way to cancel out of it.
  function forcedAnswer(m) {
    if (m.type === M.SELECT_CARD && !m.can_cancel && m.min === m.selects.length) return { type: R.SELECT_CARD, indicies: m.selects.map((_, i) => i) };
    if (m.type === M.SELECT_TRIBUTE && !m.can_cancel && m.selects.length === 1) return { type: R.SELECT_TRIBUTE, indicies: [0] };
    if (m.type === M.SELECT_UNSELECT_CARD && !m.can_cancel && !m.can_finish && !m.unselect_cards.length && m.select_cards.length === 1) return { type: R.SELECT_UNSELECT_CARD, index: 0 };
    return null;
  }

  function question(m, ctx, reply) {
    // `kind` says how a drag can start the action; without one it is only a button.
    const actions = new Map(), act = (c, label, answer, sign, kind = null, more = {}) => {
      const k = cardKey(c);
      actions.set(k, [...(actions.get(k) ?? []), { label, icon: sign, code: c.code, kind: c.location === Loc.DECK ? null : kind, ...more, act: () => reply(answer), play: (where) => { plan = where && { ...where }; reply(answer); } }]);
    };
    const activateLabel = (c, all) => { const t = all.filter((x) => cardKey(x) === cardKey(c)).length > 1 ? text(c.description, c) : ""; return t ? `Activate: ${t}` : "Activate"; };
    // Choose cards. Ones on the table are picked there; anything else is laid out above the buttons.
    const pick = (selects, options) => {
      const items = selects.map((c, i) => ({ key: cardKey(c), i, card: visible(c) })), index = (k) => items.find((x) => x.key === k).i;
      const loose = items.filter(({ card: c }) => !(c.location === Loc.HAND || c.location === Loc.MZONE || c.location === Loc.SZONE));
      return { strip: loose.length ? items.map((x) => x.card) : null,
        pick: { items, chosen: new Set(), ...options, done: (keys) => options.done(keys.map(index)),
          // Without "Confirm chosen cards", a choice that nothing can be added to is taken at once.
          full: (keys) => !settings.confirmTargets && options.full?.(keys.map(index)) && options.valid(keys.map(index)) } };
    };
    const count = (min, max) => (min === max ? plural(min, "card") : min ? `${min} to ${max} cards` : `up to ${plural(max, "card")}`);
    const hinted = (fallback) => {
      const line = (ctx.hint || fallback).replace(/%ls/g, "it").replace(/\(s\)/g, (m.max ?? 1) > 1 ? "s" : "").replace(/^Select/, "Choose").replace("a face-up cards", "face-up cards");
      return source ? `${source}: ${line[0].toLowerCase()}${line.slice(1)}` : line;
    };

    switch (m.type) {
      case M.SELECT_IDLECMD: {
        const answer = (action, index = null) => ({ type: R.SELECT_IDLECMD, action, index });
        m.activates.forEach((c, i) => act(c, activateLabel(c, m.activates), answer(Idle.SELECT_ACTIVATE, i), "activate", "activate"));
        m.summons.forEach((c, i) => {
          // A Gemini Monster already on the field is Normal Summoned a second time, with no Tribute.
          const again = c.location === Loc.MZONE, tribute = !again && data.cards[c.code].level > 4;
          act(c, again ? "Summon again" : tribute ? "Tribute Summon" : "Summon", answer(Idle.SELECT_SUMMON, i), tribute ? "tribute" : "summon", again ? null : "summon", again ? {} : { stands: Pos.FACEUP_ATTACK });
        });
        m.special_summons.forEach((c, i) => act(c, data.cards[c.code].type & SYNCHRO ? "Synchro Summon" : "Special Summon", answer(Idle.SELECT_SPECIAL_SUMMON, i), "special", "special"));
        m.monster_sets.forEach((c, i) => act(c, data.cards[c.code].level > 4 ? "Tribute Set" : "Set", answer(Idle.SELECT_MONSTER_SET, i), data.cards[c.code].level > 4 ? "tributeSet" : "setMonster", "summon", { stands: Pos.FACEDOWN_DEFENSE }));
        m.spell_sets.forEach((c, i) => act(c, "Set", answer(Idle.SELECT_SPELL_SET, i), "set", "set"));
        m.pos_changes.forEach((c, i) => {
          const now = lookup(c).position, down = isFaceDown(now), defend = !down && now & Pos.ATTACK;
          act(c, down ? "Flip Summon" : defend ? "Switch to defense" : "Switch to attack", answer(Idle.SELECT_POS_CHANGE, i), down ? "flip" : defend ? "defend" : "attack", null,
            { stands: defend ? Pos.FACEUP_DEFENSE : Pos.FACEUP_ATTACK });
        });
        const phases = { [BATTLE]: m.to_bp && (() => reply(answer(Idle.TO_BP))), [END]: m.to_ep && (() => reply(answer(Idle.TO_EP))) };
        return { actions, phases, plain: true, message: () => "Your move" };
      }
      case M.SELECT_BATTLECMD: {
        const answer = (action, index = null) => ({ type: R.SELECT_BATTLECMD, action, index });
        const open = !view.opp.monsters.some(Boolean);
        m.attacks.forEach((c, i) => act(c, open ? "Attack directly" : "Attack", answer(Battle.SELECT_BATTLE, i), "attack", "attack", { direct: c.can_direct }));
        m.chains.forEach((c, i) => act(c, activateLabel(c, m.chains), answer(Battle.SELECT_CHAIN, i), "activate", "activate"));
        const phases = { [MAIN2]: m.to_m2 && (() => reply(answer(Battle.TO_M2))), [END]: m.to_ep && (() => reply(answer(Battle.TO_EP))) };
        return { actions, phases, plain: true, message: () => "Your Battle Phase" };
      }
      case M.SELECT_CHAIN: {
        m.selects.forEach((c, i) => act(c, activateLabel(c, m.selects), { type: R.SELECT_CHAIN, index: i }, "activate", "activate"));
        const cards = [...new Map(m.selects.map((c) => [cardKey(c), visible(c)])).values()];
        const buttons = [{ label: m.forced ? "Choose a card" : "Respond", main: m.forced, act: () => respond(cards) }];
        if (!m.forced) buttons.push({ label: "Don't respond", main: true, act: () => reply({ type: R.SELECT_CHAIN, index: null }) });
        const question = () => (m.forced ? "Choose which effect goes first." : `${lastEvent ? `${lastEvent}. ` : ""}Do you want to respond?`);
        const pass = m.forced ? null : buttons[1].act;
        const lit = Object.assign(new Set(cards.map(cardKey)), { cards });
        return { actions, buttons, pass, forced: m.forced, popup: true, cards: [], lit, message: () => (prompt.choosing ? `${m.forced ? "Choose which effect goes first. " : ""}Choose a highlighted card.` : question()) };
      }
      case M.SELECT_CARD: {
        const barred = plan?.attack && plan.target ? "That monster can't be attacked now. " : ""; // dropped onto it, but an effect protects it
        // "Up to" some number still needs Confirm to stop short of it.
        const p = pick(m.selects, { max: m.max, instant: !settings.confirmTargets && m.max === 1, full: (x) => x.length === Math.min(m.max, m.selects.length), valid: (x) => x.length >= Math.max(1, m.min) && x.length <= m.max, done: (x) => reply({ type: R.SELECT_CARD, indicies: x.sort((a, b) => a - b) }) });
        return { ...p, buttons: m.can_cancel ? [{ label: "Cancel", act: () => reply({ type: R.SELECT_CARD, indicies: null }) }] : [],
          message: () => m.max > 1 ? `${hinted("Choose cards")} (${count(m.min, m.max)}, ${prompt.pick.chosen.size} chosen)` : `${barred}${hinted("Choose a card")}` };
      }
      case M.SELECT_TRIBUTE: {
        const p = pick(m.selects, { max: m.max, confirm: "Tribute", full: (x) => m.min === m.max || x.length === Math.min(m.max, m.selects.length), valid: (x) => x.length <= m.max && sum(x.map((i) => m.selects[i].release_param)) >= m.min, done: (x) => reply({ type: R.SELECT_TRIBUTE, indicies: x }) });
        if (m.selects.some((c) => cardKey(c) === plan?.tribute)) p.pick.chosen.add(plan.tribute); // dropped onto it
        return { ...p, buttons: m.can_cancel ? [{ label: "Cancel", act: () => reply({ type: R.SELECT_TRIBUTE, indicies: null }) }] : [], message: () => `Choose ${plural(m.min, "monster")} to Tribute` };
      }
      case M.SELECT_SUM: {
        const value = (c) => c.amount & 0xffff;
        const p = pick(m.selects, { max: m.selects.length, full: (x) => m.selects.every((_, j) => x.includes(j) || !sumIsValid(m, [...x, j])), valid: (x) => sumIsValid(m, x), done: (x) => reply({ type: R.SELECT_SUM, indicies: x.sort((a, b) => a - b) }) });
        return { ...p, message: () => `${hinted("Choose cards")}. Total ${sum(m.selects_must.map(value)) + sum([...prompt.pick.chosen].map((k) => value(m.selects[prompt.pick.items.find((x) => x.key === k).i])))} of ${m.amount}` };
      }
      case M.SELECT_UNSELECT_CARD: {
        const all = [...m.select_cards, ...m.unselect_cards];
        const p = pick(all, { max: 1, instant: true, valid: () => true, done: ([i]) => reply({ type: R.SELECT_UNSELECT_CARD, index: i }) });
        m.unselect_cards.forEach((c) => p.pick.chosen.add(cardKey(c)));
        const stop = () => reply({ type: R.SELECT_UNSELECT_CARD, index: null });
        return { ...p, buttons: m.can_finish ? [{ label: "Done", main: true, act: stop }] : m.can_cancel ? [{ label: "Cancel", act: stop }] : [], message: () => hinted("Choose a card") };
      }
      case M.SELECT_EFFECTYN: case M.SELECT_YESNO: {
        const type = m.type === M.SELECT_YESNO ? R.SELECT_YESNO : R.SELECT_EFFECTYN, asked = text(m.description, m) || (m.code ? `Use the effect of ${nameOf(m)}?` : "Use this effect?");
        const no = () => reply({ type, yes: false });
        return { buttons: [{ label: "Yes", main: true, act: () => reply({ type, yes: true }) }, { label: "No", act: no }], pass: no, popup: true, cards: m.type === M.SELECT_EFFECTYN ? [visible(m)] : [], lit: new Set(m.type === M.SELECT_EFFECTYN ? [cardKey(m)] : []), message: () => asked };
      }
      case M.SELECT_OPTION:
        // Some older versions of a card have no wording for their choices: name the card, or the plain summon.
        const unnamed = (o) => (data.cards[Number(BigInt(o) >> 20n)] ? `${data.cards[Number(BigInt(o) >> 20n)].name}'s effect` : BigInt(o) === 1n ? "Normal Summon" : "");
        return { buttons: m.options.map((o, index) => ({ label: text(o) || unnamed(o) || `Option ${index + 1}`, act: () => reply({ type: R.SELECT_OPTION, index }) })), message: () => hinted("Choose one") };
      case M.SELECT_POSITION: {
        const names = [[Pos.FACEUP_ATTACK, "Attack position"], [Pos.FACEUP_DEFENSE, "Defense position"], [Pos.FACEDOWN_DEFENSE, "Face-down defense"], [Pos.FACEDOWN_ATTACK, "Face-down attack"]];
        return { buttons: names.filter(([p]) => m.positions & p).map(([position, label], i) => ({ label, main: !i, sign: stance(data, m.code, position), act: () => reply({ type: R.SELECT_POSITION, position }) })), message: () => `Choose a position for ${nameOf(m)}` };
      }
      case M.ANNOUNCE_RACE: case M.ANNOUNCE_ATTRIB: {
        const race = m.type === M.ANNOUNCE_RACE, chosen = [];
        const choose = (b, e) => { if (chosen.includes(b)) chosen.splice(chosen.indexOf(b), 1); else chosen.push(b); e.currentTarget.setAttribute("aria-pressed", String(chosen.includes(b)));
          if (chosen.length === m.count) reply(race ? { type: R.ANNOUNCE_RACE, races: chosen } : { type: R.ANNOUNCE_ATTRIB, attributes: chosen.map(Number) }); };
        return { extra: h("div.buttons", {}, bits(m.available).map((b) => h("button.act", { type: "button", "aria-pressed": "false", onclick: (e) => choose(b, e) }, (race ? raceName : attributeName)(data, b)))),
          message: () => `Declare ${m.count > 1 ? m.count : race ? "a Type" : "an Attribute"}` };
      }
      case M.ANNOUNCE_NUMBER:
        return { buttons: m.options.map((n, value) => ({ label: `${n}`, act: () => reply({ type: R.ANNOUNCE_NUMBER, value }) })), message: () => hinted("Declare a number") };
      case M.ANNOUNCE_CARD: {
        const names = declarable(data, m.opcodes).sort((a, b) => a.name.localeCompare(b.name)), results = h("div.buttons");
        const search = h("input", { type: "search", id: "card-search", "aria-label": "Card name", placeholder: "Type a card name", autocomplete: "off", oninput: () => list() });
        const list = () => results.replaceChildren(...names.filter((d) => d.name.toLowerCase().includes(search.value.trim().toLowerCase())).slice(0, 8)
          .map((d) => button(d.name, () => reply({ type: R.ANNOUNCE_CARD, card: d.alias || d.id }))));
        list();
        search.addEventListener("input", () => numberChoices()); // new results, new numbers
        return { extra: h("div.search", {}, search, results), message: () => "Declare a card name" };
      }
      default: return null; // zones, sorting and counters: automatic() decides
    }
  }
  const keyed = (key) => { const [controller, location, sequence] = key.split("-").map(Number); return { controller, location, sequence }; };

  // ---- Events --------------------------------------------------------------------------------
  let lastEvent = "", source = ""; // `source`: the card whose effect is being used
  // A name in the log reads like a card on the board: resting on it or choosing it shows the card.
  const logged = {
    look: (d) => { if (!drag?.moving && !menu && !compact.matches) showInfo({ code: d.id }); },
    read: (d) => { showInfo({ code: d.id }); placeNear(); },
  };
  // `line` is a string, or an array of strings and `named` cards.
  const say = (line, cls = "") => {
    const parts = [line].flat(), entry = { parts, cls };
    log.push(entry); lastEvent = parts.map((p) => (typeof p === "string" ? p : data.cards[p.code].name)).join("");
    history.append(logLine(data, entry, logged)); history.scrollTop = history.scrollHeight;
  };
  const wait = (ms) => new Promise((done) => {
    const t = setTimeout(done, hurry ? Math.min(ms, 80) : ms * (settings.fast ? 0.35 : 1));
    skipWait = () => { clearTimeout(t); done(); };
  });
  async function announce(line, code, ms) {
    callout.replaceChildren(...(code ? [h("span.picture", {}, cardPicture(data, { code }))] : []), h("span", {}, line));
    callout.hidden = false;
    await wait(ms);
    callout.hidden = true;
  }
  // Fades in over the board and out again. Choosing it moves on. Fast duels shorten it less than the rest, or it only flickers.
  async function flash(title, small) {
    const ms = settings.fast ? 700 : 1200;
    banner.style.setProperty("--ms", `${ms}ms`);
    banner.replaceChildren(h("span.box", {}, h("b", {}, title), h("small", {}, small)));
    banner.hidden = false;
    await new Promise((done) => { const t = setTimeout(done, hurry ? 80 : ms); skipWait = () => { clearTimeout(t); done(); }; });
    banner.hidden = true;
  }
  let turnMine = false, shownPhase = 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)"), sounds = createSounds(settings);
  sounds.preload();
  const spot = (c) => screen.querySelector(`[data-key="${cardKey(c)}"]`) ?? screen.querySelector(`[data-zone="${cardKey(c)}"]`) ?? screen.querySelector(`[data-pile="${c.controller}-${c.location}"]`);
  // Where a card is. The Graveyard and the banished pile are drawn with their top card or none, so a card that
  // leaves, reaches or acts in one of them brings its own face.
  function placeCard(c, code) {
    const el = spot(c), at = placeOf(el);
    if (at && code && c.location & (Loc.GRAVE | Loc.REMOVED) && !isFaceDown(c.position) && el.matches(".pile")) at.pic = cardPicture(data, { code });
    return at;
  }
  // Every event passes through here, so motion.js can animate any of them.
  const cue = async (name, el, places = {}) => { const ms = stage.play(name, { el, ...places }); if (ms) await wait(ms); return ms; };
  // The coins or dice land over the board before the log and the strip say what they show.
  async function toss(kind, results, line) {
    sounds.play(kind === "coin" ? "coinflip" : "diceroll");
    const thrown = stage.toss(kind, results, middleOf(board));
    await wait(thrown.ms);
    say(line);
    await announce(lastEvent, 0, 900);
    thrown.clear();
  }
  function gain(p, amount) {
    const el = screen.querySelector(`[data-lp="${p}"]`);
    sounds.play("gainlp");
    cue("recover", el);
    el?.append(h("em", {}, `+${amount}`));
  }
  // Life points lost show where the blow lands: on the player's monster in the battle or the one being destroyed, else on
  // their hand. When a monster is about to be destroyed, the number waits and shows together with that.
  let battle = null, solving = false; // the battle whose damage step this is; whether an effect is resolving
  const waiting = [], counted = new Set();
  const destroys = (m) => m.type === M.MOVE && m.from.location === Loc.MZONE && m.reason & 0x1;
  const ENDS = new Set([M.CHAINING, M.CHAIN_SOLVING, M.CHAIN_SOLVED, M.ATTACK, M.NEW_PHASE, M.DAMAGE_STEP_END]); // no destruction after these goes with the damage before
  const together = (events, i) => { const rest = events.slice(i + 1), end = rest.findIndex((m) => ENDS.has(m.type)); return end < 0 ? rest : rest.slice(0, end); };
  function landing(p, near, from) { // `near`: the events around the damage, among them any destruction that goes with it
    const leaving = near.find((m) => destroys(m) && m.from.controller === p);
    const fought = !solving && [battle?.card, battle?.target].find((c) => c?.controller === p);
    return (leaving && from.get(leaving)) || (fought && placeOf(spot(fought))) || middleOf(p === me ? hand : rivalHand);
  }
  function strike() {
    if (!waiting.length) return false;
    sounds.play("damage");
    for (const { at, amount } of waiting.splice(0)) stage.hit(at, amount);
    return true;
  }
  // Someone shows cards: put them on the table until the player has read them.
  const readShown = () => new Promise((resolve) => {
    const { cards, line } = shown, strip = cards.map((c, i) => ({ ...c, sequence: 100 + i })); // only to be read: apart from the cards in play
    shown = null;
    hurry = false;
    prompt = { strip, message: () => line, buttons: [{ label: "Continue", main: true, act: () => { prompt = null; draw(); resolve(); } }] };
    draw();
  });

  // What can come between cards being shown and the choice among them: more showing, notes on cards, and the question.
  const beforeChoice = (m) => m.type === M.CONFIRM_CARDS || m.type === M.CONFIRM_DECKTOP || /^(HINT|CARD_HINT|PLAYER_HINT|SELECT_|ANNOUNCE_|SORT_)/.test(M[m.type]);

  // The card just put on a monster zone, and where it came from. The engine reports the summon next, and that cue shows the whole way.
  let arrival = null;
  async function onEvents(events, now) {
    if (quitting) return;
    if (shown && !events.every(beforeChoice)) await readShown(); // before the board moves on
    const from = new Map(events.filter((m) => m.type === M.MOVE).map((m) => [m, ghost?.key === cardKey(m.from) ? placeOf(ghost.el.firstElementChild) : placeCard(m.from, m.card)]));
    const before = new Map(events.filter((m) => m.type === M.POS_CHANGE || m.type === M.FLIPSUMMONING).map((m) => [m, { from: placeOf(spot(m)) }]));
    if (from.size) dropGhost();
    view = now;
    draw();
    for (const [i, m] of events.entries()) {
      if (shown && !beforeChoice(m)) await readShown();
      if (quitting) return;
      const mine = m.player === me, theirs = m.controller === 1 - me;
      switch (m.type) {
        case M.NEW_TURN: seen.clear(); turnMine = mine; shownPhase = 0; sounds.play("nextturn"); say(`Turn ${view.turn}: ${m.player === me ? "your turn" : `${cpu.name}'s turn`}`, "turn"); break;
        case M.NEW_PHASE: {
          battle = null;
          const step = phaseStep(m.phase), whose = turnMine ? "Your turn" : `${cpu.name}'s turn`;
          if (step === shownPhase || !PHASE_NAMES[step]) break;
          shownPhase = step;
          lastEvent = ""; // what happened before is no longer what a question is about
          if (step > 1) sounds.play("phase"); // the Draw Phase has the sound of the new turn
          await (step === 1 ? flash(whose, PHASE_NAMES[step]) : flash(PHASE_NAMES[step], whose)); // the Draw Phase is also the new turn
          break;
        }
        case M.HINT: {
          const [name, edge] = (m.hint_type === OcgHintType.EVENT && MOMENTS[Number(m.hint)]) || [];
          if (!name) break;
          const whose = turnMine ? "your" : `${cpu.name}'s`;
          lastEvent = edge ? `${edge} ${whose} ${name}` : `${whose[0].toUpperCase()}${whose.slice(1)} ${name}`;
          break;
        }
        case M.DRAW: sounds.play("draw"); say(`${verb(m.player, "draw", "draws")} ${plural(m.drawn.length, "card")}`); {
          const deck = placeOf(spot({ controller: m.player, location: Loc.DECK, sequence: -1 })), cards = [...(mine ? hand : rivalHand).children].slice(-m.drawn.length);
          if (deck) deck.pic ??= cardBack(); // the last card of the deck
          await wait(Math.max(200, ...cards.map((el, i) => stage.play("draw", { el, from: deck, delay: i * 110 }))));
          break;
        }
        case M.POS_CHANGE: {
          const up = isFaceDown(m.prev_position) && !isFaceDown(m.position);
          sounds.play(up ? "flip" : "set");
          await cue(up ? "flip" : "turn", spot(m), before.get(m)); break;
        }
        case M.MOVE: {
          const fate = moveCue(m);
          if (fate === "destroy") sounds.play("destroyed");
          else if (fate === "banish") sounds.play("banished");
          else if (fate === "draw" || fate === "return") sounds.play("draw");
          else if (fate === "tribute" || fate === "discard" || m.to.location === Loc.GRAVE) sounds.play("set", 0.6);
          let ms = 0, struck = false;
          if (destroys(m)) {
            // Damage from the same effect may only be listed after the destruction.
            for (const later of together(events, i)) if (later.type === M.DAMAGE && !counted.has(later)) { counted.add(later); waiting.push({ at: landing(later.player, [m, ...together(events, i)], from), amount: later.amount }); }
            struck = strike();
          }
          arrival = fate === "move" && m.to.location === Loc.MZONE && m.from.location !== Loc.MZONE && from.get(m) ? { key: cardKey(m.to), from: from.get(m) } : null;
          if (arrival) stage.play(fate, { el: spot(m.to), from: arrival.from }); // not waited for: a summon takes over
          else if (from.get(m)) ms = await cue(fate, spot(m.to), { from: from.get(m), to: placeCard(m.to, m.card) });
          if (struck) await wait(400); // time to read the number
          if (m.from.location === Loc.HAND && m.from.controller !== me) seen.clear();
          const card = data.cards[m.card]?.name, away = m.to.location === Loc.GRAVE || m.to.location === Loc.REMOVED;
          if (card && away) {
            const how = FATES[fate];
            if (how) { say([named({ code: m.card }), ` ${how}`]); if (!ms) await wait(260); }
          }
          break;
        }
        case M.SET: sounds.play("set"); say([`${verb(m.controller, "set", "sets")} `, theirs ? "a card" : named(m)]); await wait(theirs ? 300 : 0); break;
        case M.SUMMONING: case M.SPSUMMONING: case M.FLIPSUMMONING: {
          const how = m.type === M.SUMMONING ? "Summon" : m.type === M.SPSUMMONING ? "Special Summon" : "Flip Summon";
          say([`${verb(m.controller, how, `${how}s`)} `, named(m)]);
          sounds.play(m.type === M.FLIPSUMMONING ? "flip" : data.cards[m.code]?.type & TOKEN ? "token" : m.type === M.SUMMONING ? "summon" : "specialsummon");
          await cue(m.type === M.SUMMONING ? "summon" : m.type === M.SPSUMMONING ? "special" : "flip", spot(m), arrival?.key === cardKey(m) ? { from: arrival.from } : before.get(m));
          arrival = null;
          await (theirs ? announce(lastEvent, m.code, 900) : null); break;
        }
        case M.CHAINING: source = nameOf(m); sounds.play(m.chain_size > 1 ? "chain" : "activate"); say([`${verb(m.triggering_controller, "activate", "activates")} `, named(m)]); await cue(data.cards[m.code].type & SPELL ? "spell" : data.cards[m.code].type & TRAP ? "trap" : "effect", spot(m), { from: placeCard(m, m.code), to: placeCard(m, m.code) }); await announce(lastEvent, m.code, m.triggering_controller === me ? 650 : 1200); break;
        case M.CHAIN_NEGATED: case M.CHAIN_DISABLED: sounds.play("info"); say("The effect is negated"); await announce(lastEvent, 0, 700); break;
        // A direct attack goes for the hand.
        case M.ATTACK: sounds.play(m.target ? "attack" : "directattack"); say([named(lookup(m.card)), " attacks ", m.target ? named(lookup(m.target)) : m.card.controller === me ? `${cpu.name} directly` : "you directly"]); battle = null; await cue("attack", spot(m.card), { to: m.target ? placeOf(spot(m.target)) : middleOf(m.card.controller === me ? rivalHand : hand) }) || await wait(520); break;
        case M.DAMAGE: case M.PAY_LPCOST: {
          say(m.type === M.DAMAGE ? `${verb(m.player, "take", "takes")} ${m.amount} damage` : `${verb(m.player, "pay", "pays")} ${m.amount} life points`, "damage");
          if (counted.has(m)) break;
          waiting.push({ at: landing(m.player, together(events, i), from), amount: m.amount });
          const dies = !solving && m.type === M.DAMAGE && (battle?.card.destroyed || battle?.target?.destroyed);
          if (dies || (m.type === M.DAMAGE && together(events, i).some(destroys))) break;
          strike(); await wait(600); break;
        }
        case M.RECOVER: say(`${verb(m.player, "gain", "gains")} ${m.amount} life points`); gain(m.player, m.amount); await wait(500); break;
        // The blow: the attacker charges, and a monster it hits is knocked about.
        case M.BATTLE: {
          battle = m;
          const struck = m.target?.location ? spot(m.target) : null; // a direct attack has no location
          if (struck) stage.play("struck", { el: struck, delay: IMPACT });
          await cue("clash", spot(m.card), { to: struck ? placeOf(struck) : middleOf(m.card.controller === me ? rivalHand : hand) });
          break;
        }
        case M.CHAIN_SOLVING: solving = true; break;
        case M.CHAIN_SOLVED: solving = false; break;
        // Nothing was destroyed after all.
        case M.DAMAGE_STEP_END: battle = null; if (strike()) await wait(600); break;
        case M.TOSS_COIN: await toss("coin", m.results, `Coin toss: ${m.results.map((x) => (x ? "heads" : "tails")).join(", ")}`); break;
        case M.TOSS_DICE: await toss("die", m.results, `Dice roll: ${m.results.join(", ")}`); break;
        case M.CHAIN_END: source = ""; break;
        case M.EQUIP: sounds.play("equip"); break;
        case M.SHUFFLE_DECK: sounds.play("shuffle"); break;
        case M.ADD_COUNTER: sounds.play("addcounter"); break;
        case M.REMOVE_COUNTER: sounds.play("removecounter"); break;
        case M.SHUFFLE_HAND: if (!mine) seen.clear(); break;
        case M.CONFIRM_CARDS: case M.CONFIRM_DECKTOP: {
          const cards = m.type === M.CONFIRM_DECKTOP ? m.cards : mine ? m.cards.filter((c) => c.controller !== me) : [];
          if (!cards.length) break;
          if (shown) await readShown();
          sounds.play("reveal");
          cards.forEach((c) => { if (c.location === Loc.HAND && c.controller !== me) seen.set(cardKey(c), c.code); });
          // A hand is laid out in the order it is held on the table.
          shown = { cards: cards.map((c) => ({ ...c, position: Pos.FACEUP_ATTACK })).sort((a, b) => (a.location === Loc.HAND && b.location === Loc.HAND ? a.sequence - b.sequence : 0)),
            line: `${cards[0].controller === me ? "Your" : `${cpu.name}'s`} ${plural(cards.length, "card")} revealed` };
          break;
        }
        case M.WIN: winReason = m.reason; if (strike()) await wait(900); break;
        case M.MATCH_KILL: matchKill = true; break;
      }
    }
  }

  // ---- Running -------------------------------------------------------------------------------
  const decks = me ? [cpu.deck, you.deck] : [you.deck, cpu.deck];
  let left = null;
  function leave(how) { left = how; quitting = true; prompt = null; listening.abort(); skipWait?.(); duel.end(); }
  const listening = new AbortController();
  const surrender = () => leave("quit");
  showInfo(null);
  const duel = hostDuel({ data, decks, human: me, ask, onEvents, onStuck: (value) => { stuck = value; if (value) { screen.classList.remove("opening"); drawPrompts(); } else draw(); } });
  // Escape and the right button back out of what the player has begun: a drag, a chosen card, an open pile, and
  // then a response.
  const backOut = () => {
    if (drag?.moving || selected || openPile || compact.matches && !info.classList.contains("empty")) { cancelDrag(); unselect(); }
    else if (prompt?.next) { delete prompt.next; drawPrompts(); }
    else if (prompt?.choosing) peek(false);
    else if (prompt?.takeBack && prompt.pick?.chosen.size && !prompt.pick.instant) { prompt.pick.chosen.clear(); draw(); } // the cards first
    else if (prompt?.takeBack && !prompt.hidden) prompt.takeBack();
    else return false;
    return true;
  };
  const keys = (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (e.key === "Escape") return void (e.repeat || backOut()); // holding it down goes back one step
    // A key held down answers one question, not the ones after it. Digits typed into the card search are text.
    const key = e.key.toUpperCase();
    if (!/^[0-9QWE]$/.test(key) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.("input") || drag?.moving) return;
    const choice = document.querySelector(`[data-hotkey="${key}"]`);
    if (choice) { e.preventDefault(); choice.click(); }
  };
  // With nothing to back out of, the right button says "Don't respond" or "No", offers the next phase when the move is
  // the player's, or hurries along what is playing. A question that has only just appeared isn't declined, or followed
  // by another, so that clicking to hurry can't pass it by.
  const offerNext = () => {
    const next = Number(Object.keys(prompt.phases).find((p) => prompt.phases[p])); // in the order of the turn
    if (!next) return;
    prompt.next = next;
    drawPrompts();
    popup.querySelector('[data-key="stay"]')?.focus({ preventScroll: true });
  };
  const rightButton = () => {
    // As with declining, a question that has only just appeared isn't taken back: the click may have been to hurry.
    if (document.querySelector("dialog[open]") || prompt?.takeBack && performance.now() - prompt.asked <= 500 || backOut()) return;
    if (!prompt) { hurry = true; skipWait?.(); }
    else if (prompt.hidden) peek(false);
    else if (performance.now() - prompt.asked <= 500) return;
    else if (prompt.pass) prompt.pass();
    else if (prompt.phases) offerNext();
  };
  const on = (type, f, options = {}) => window.addEventListener(type, f, { signal: listening.signal, ...options });
  on("keydown", keys); on("contextmenu", rightClick(rightButton)); on("pointerdown", press); on("pointermove", move); on("pointerup", release); on("pointercancel", () => cancelDrag()); on("blur", () => cancelDrag()); on("resize", placeNear);
  on("beforeunload", (e) => { e.preventDefault(); e.returnValue = ""; }); // a duel in progress is lost if the page goes on("scroll", placeNear, { capture: true });
  on("click", (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, { capture: true });
  try {
    const r = await duel.run();
    if (!r) return { result: left, turns: view?.turn ?? 0, record: duel.record };
    if (r.problems.length) console.warn("Engine reported:", r.problems);
    const result = r.winner === me ? "win" : r.winner === 1 - me ? "loss" : r.winner === null ? "error" : "draw";
    return { result, turns: r.turns, lp: [r.lp[me], r.lp[1 - me]], reason: winReason, matchKill, stopped: r.stopped, record: duel.record };
  } catch (e) {
    console.error(e);
    return { result: e.blocked ? "blocked" : "error", detail: e.message, record: duel.record };
  } finally { listening.abort(); }
}
