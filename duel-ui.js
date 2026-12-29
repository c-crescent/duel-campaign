// The duel screen. It draws what `context.view` allows, and turns clicks into answers for the engine.
import { OcgResponseType as R, SelectBattleCMDAction as Battle, SelectIdleCMDAction as Idle } from "ocgcore-wasm";
import { Loc, M, Pos, cardKey, describe, isFaceDown, sumIsValid } from "./engine.js";
import { automatic, bits } from "./bot.js";
import { hostDuel } from "./duel-host.js";
import { attributeName, cardPicture, h, isMonster, positionText, raceName, stat, typeLine } from "./card-ui.js";

const BATTLE = 8, MAIN2 = 256, END = 512;
const PHASES = [[1, "Draw"], [2, "Standby"], [4, "Main 1"], [BATTLE, "Battle"], [MAIN2, "Main 2"], [END, "End turn"]];
const phaseStep = (p) => (p >= 8 && p <= 128 ? BATTLE : p); // the engine splits the Battle Phase into several
const EQUIP = 0x40000, FIELD = 0x80000, ATTACK_DIRECTLY = 31; // card types; the number of the engine's question
const PILE = { [Loc.GRAVE]: ["grave", "Graveyard", "Grave"], [Loc.REMOVED]: ["banished", "Banished"], [Loc.EXTRA]: ["extra", "Extra Deck"] };
const DESTROYED = 0x1, TRIBUTED = 0x2, DISCARDED = 0x4000;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Resolves to { result: "win" | "loss" | "draw" | "quit" | "stuck" | "blocked" | "error", turns, lp, reason, stopped, record, detail }.
export async function playDuel({ root, data, you, cpu, settings, openMenu }) {
  const me = Math.random() < 0.5 ? 0 : 1;       // the engine always lets player 0 go first
  const nameOf = (c) => (c?.code ? data.cards[c.code]?.name ?? "a card" : "a face-down card");
  const who = (p) => (p === me ? "You" : cpu.name);
  const verb = (p, you_, they) => (p === me ? `You ${you_}` : `${cpu.name} ${they}`);
  // Prompt texts sometimes leave gaps for a card and its place.
  const text = (desc, c) => {
    let i = 0;
    return describe(data, desc).replace(/%ls/g, () => (i++ ? data.system[c?.location === Loc.HAND ? 1001 : c?.location === Loc.MZONE ? 1002
      : c?.location === Loc.SZONE ? 1003 : c?.location === Loc.GRAVE ? 1004 : 1000] : nameOf(c)));
  };

  let view = null, prompt = null, selected = null, openPile = null, quitting = false, stuck = false, winReason = null, skipWait = null;
  const log = [], seen = new Map(); // `seen`: cards in the opponent's hand that an effect has shown us

  const board = h("div.board"), hand = h("div.hand"), rivalHand = h("div.rival-hand"), info = h("section.info", { "aria-label": "Card details" });
  const dock = h("section.dock", { "aria-label": "Your move" }), status = h("p.status", { "aria-live": "polite" }), history = h("ol.log", { "aria-label": "Duel log", tabindex: 0 });
  const callout = h("button.callout", { type: "button", hidden: true, onclick: () => skipWait?.() });
  const seats = [h("div.seat.rival"), h("div.seat.you")], phases = h("nav.phases", { "aria-label": "Phases" });
  const screen = h("main.duel", {},
    info,
    h("div.table", {}, h("header.top", {}, h("h1", {}, `${you.name} against ${cpu.name}`), h("button.plain", { type: "button", id: "menu", onclick: () => openMenu({ log, surrender, record: duel.record }) }, "Menu")),
      h("div.arena", {}, seats[0], rivalHand, board, seats[1], phases), callout), hand, dock, h("aside.story", {}, h("h2.log-title", {}, "Duel log"), history));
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
    return c.controller === me || c.location === Loc.GRAVE || c.location === Loc.REMOVED ? { ...c, position: Pos.FACEUP_ATTACK } : { ...c, code: 0 };
  };
  const place = (c) => {
    const owner = c.controller === me ? "your" : `${cpu.name}'s`;
    if (c.location === Loc.HAND) return `${owner} hand`;
    if (c.location === Loc.MZONE) return `${owner} field, ${positionText(c)}`;
    if (c.location === Loc.SZONE) return `${owner} field${isFaceDown(c.position) ? ", face-down" : ""}`;
    return `${owner} ${PILE[c.location]?.[1] ?? "Deck"}`;
  };

  function cardButton(c, { showStats = false } = {}) {
    const key = cardKey(c), acts = prompt?.actions?.get(key), pickable = prompt?.pick?.items.some((x) => x.key === key), picked = prompt?.pick?.chosen.has(key);
    const d = c.code ? data.cards[c.code] : null, monster = showStats && d && isMonster(d);
    const drags = acts?.some((a) => canDrag(a, c));
    const label = [nameOf(c), monster ? `${stat(c.atk)} attack, ${stat(c.def)} defense` : "", place(c), acts || pickable ? (picked ? "chosen" : "available") : ""].filter(Boolean).join(", ");
    const counters = Object.values(c.counters ?? {}).reduce((a, x) => a + (typeof x === "number" ? x : x?.count ?? 0), 0);
    return h("button.card", {
      type: "button", "data-key": key, "aria-label": label, "aria-pressed": pickable ? String(!!picked) : undefined,
      class: `${acts || pickable ? "can" : ""} ${drags ? "drags" : ""} ${ghost?.key === key ? "lifted" : ""} ${picked ? "picked" : ""} ${selected === key ? "selected" : ""} ${c.location === Loc.MZONE && c.position & Pos.DEFENSE ? "defense" : ""}`,
      onclick: () => tapCard(key), onmouseenter: () => { if (!drag?.moving && !menu && !matchMedia("(max-width: 899px)").matches) showInfo(c); }, onfocus: (e) => { if (e.target.matches(":focus-visible")) showInfo(c); },
    }, cardPicture(data, c), monster && !isFaceDown(c.position) ? h("span.stats", {}, h("b", { class: c.position & Pos.ATTACK ? "on" : "" }, `${stat(c.atk)}`), h("b", { class: c.position & Pos.DEFENSE ? "on" : "" }, `${stat(c.def)}`)) : null,
    counters ? h("span.counters", {}, `${counters}`) : null);
  }
  function pileButton(controller, location, list, count) {
    const [id, label, short] = PILE[location], owner = controller === me ? "Your" : `${cpu.name}'s`;
    const active = list.some((c) => c && (prompt?.actions?.has(cardKey(c)) || prompt?.pick?.items.some((x) => x.key === cardKey(c))));
    const top = location === Loc.GRAVE ? list.at(-1) : null;
    return h("button.pile", { type: "button", "data-key": `${id}-${controller}`, "data-pile": `${controller}-${location}`, class: active ? "can" : "", disabled: !list.length,
      "aria-label": `${owner} ${label}, ${plural(count, "card")}${active ? ", available" : ""}`,
      onclick: () => { openPile = openPile?.key === `${controller}-${location}` ? null : { key: `${controller}-${location}`, controller, location }; draw(); } },
    top ? cardPicture(data, top) : location === Loc.EXTRA && count ? h("span.back") : null, h("span.count", {}, `${short ?? label.split(" ")[0]} ${count}`));
  }
  const deckPile = (controller, count) => h("div.pile", { "data-pile": `${controller}-${Loc.DECK}`, role: "img", "aria-label": `${controller === me ? "Your" : `${cpu.name}'s`} deck, ${plural(count, "card")}` },
    count ? h("span.back") : null, h("span.count", {}, `Deck ${count}`));
  const zone = (c, controller, location, sequence, label = "") => h("div.zone", { class: label ? "field" : "", "data-zone": `${controller}-${location}-${sequence}` }, c ? cardButton(c, { showStats: location === Loc.MZONE }) : label ? h("span.count", {}, label) : null);

  function draw() {
    if (!view) return;
    const focus = document.activeElement?.closest?.("[data-key]")?.dataset.key ?? null, inScreen = screen.contains(document.activeElement);
    const { me: a, opp: b } = view, rival = 1 - me, five = [0, 1, 2, 3, 4], flip = [4, 3, 2, 1, 0];
    screen.classList.toggle("your-turn", view.turnPlayer === me);
    const removed = (p, side) => (side.banished.length ? pileButton(p, Loc.REMOVED, side.banished, side.banished.length) : null);
    [[rival, b, cpu.name, `${cpu.name} has`], [me, a, "You", "You have"]].forEach(([p, side, name, has], i) => seats[i].replaceChildren(
      ...[h("div.lp", { "data-lp": p, role: "group", "aria-label": `${has} ${side.lp} life points` }, h("span", {}, name), h("strong", {}, `${side.lp}`)), removed(p, side)].filter(Boolean)));
    drawPhases();
    board.replaceChildren(
      deckPile(rival, b.deck), ...flip.map((i) => zone(b.spells[i], rival, Loc.SZONE, i)), pileButton(rival, Loc.EXTRA, [], b.extraCount),
      pileButton(rival, Loc.GRAVE, b.grave, b.grave.length), ...flip.map((i) => zone(b.monsters[i], rival, Loc.MZONE, i)), zone(b.spells[5], rival, Loc.SZONE, 5, "Field"),
      h("div.divide"),
      zone(a.spells[5], me, Loc.SZONE, 5, "Field"), ...five.map((i) => zone(a.monsters[i], me, Loc.MZONE, i)), pileButton(me, Loc.GRAVE, a.grave, a.grave.length),
      pileButton(me, Loc.EXTRA, a.extra.filter(Boolean), a.extraCount), ...five.map((i) => zone(a.spells[i], me, Loc.SZONE, i)), deckPile(me, a.deck));
    hand.replaceChildren(...a.hand.filter(Boolean).map((c) => cardButton(c)));
    rivalHand.replaceChildren(...b.hand.filter(Boolean).map((c) => (c.code || prompt?.pick?.items.some((x) => x.key === cardKey(c)) ? cardButton(visible(c)) : h("span.back", { "data-key": cardKey(c) }))));
    rivalHand.setAttribute("aria-label", `${cpu.name} holds ${plural(b.hand.length, "card")}`); rivalHand.setAttribute("role", "group");
    drawDock();
    if (focus) screen.querySelector(`button[data-key="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
    if (inScreen && !screen.contains(document.activeElement)) (dock.querySelector("button, input") ?? screen.querySelector(".can") ?? phases.querySelector("button:enabled"))?.focus({ preventScroll: true });
  }

  // Every phase of the turn, top to bottom. The ones the player can move to now are buttons that work.
  function drawPhases() {
    const now = phaseStep(view.phase), yours = view.turnPlayer === me;
    phases.classList.toggle("rival", !yours);
    phases.replaceChildren(h("p", {}, h("b", {}, yours ? "Your turn" : `${cpu.name}'s turn`), h("span", {}, `Turn ${view.turn}`)),
      ...PHASES.map(([p, name]) => h("button.phase", { type: "button", "data-key": `phase-${p}`, disabled: !prompt?.phases?.[p], "aria-current": p === now ? "step" : undefined, onclick: () => prompt?.phases?.[p]?.() }, name)));
  }

  function showInfo(c) {
    if (!c?.code) { info.replaceChildren(h("p.quiet", {}, c ? "This card is face-down. You can't see it yet." : "Choose any card to read it.")); info.classList.toggle("empty", !c); return; }
    const d = data.cards[c.code], live = c.location === Loc.MZONE;
    info.classList.remove("empty");
    info.replaceChildren(h("div.picture", {}, cardPicture(data, { code: c.code })), h("div.words", {}, h("h2", {}, d.name), h("p.type", {}, typeLine(data, d)),
      isMonster(d) ? h("p.numbers", {}, h("span", {}, "ATK ", h("b", {}, `${stat(live ? c.atk : d.atk)}`)), h("span", {}, "DEF ", h("b", {}, `${stat(live ? c.def : d.def)}`)),
        live && (c.atk !== d.atk || c.def !== d.def) ? h("span.quiet", {}, `printed ${stat(d.atk)}/${stat(d.def)}`) : null) : null,
      h("p.text", { tabindex: 0 }, d.desc.replace(/\r/g, ""))),
      h("button.plain.close", { type: "button", "aria-label": "Close card details", onclick: () => { selected = null; showInfo(null); draw(); } }, "Close"));
  }

  const button = (label, act, cls = "") => h("button.act", { type: "button", class: cls, onclick: act }, label);
  function drawDock() {
    if (stuck) { // the engine has stopped talking to us
      status.textContent = "The duel has stopped responding. You can wait, or end it.";
      dock.replaceChildren(status, h("div.buttons", {}, button("End this duel", () => leave("stuck"), "main")));
      return;
    }
    const rows = [], buttons = [];
    if (openPile) {
      const side = openPile.controller === me ? view.me : view.opp, list = side[{ [Loc.GRAVE]: "grave", [Loc.REMOVED]: "banished", [Loc.EXTRA]: "extra" }[openPile.location]].filter(Boolean);
      rows.push(h("div.strip", { role: "group", "aria-label": PILE[openPile.location][1] }, [...list].reverse().map((c) => cardButton(c))));
    } else if (prompt?.strip) rows.push(h("div.strip", { role: "group", "aria-label": "Choices" }, prompt.strip.map((c) => cardButton(c))));
    if (prompt?.extra) rows.push(prompt.extra);
    status.textContent = openPile && !prompt?.pick ? `${openPile.controller === me ? "Your" : `${cpu.name}'s`} ${PILE[openPile.location][1]}` : prompt ? prompt.message() : view.turnPlayer === me ? "Resolving…" : `${cpu.name} is playing…`;
    const acts = menu ? null : prompt?.actions?.get(selected); // a dropped card shows its choices where it was dropped
    if (acts) buttons.push(...acts.map((a, i) => button(a.label, a.act, i ? "" : "main")));
    if (prompt?.pick) {
      const p = prompt.pick;
      const b = button(p.confirm ?? "Confirm", () => p.done([...p.chosen]), "main");
      b.disabled = !p.valid([...p.chosen].map((k) => p.items.findIndex((x) => x.key === k)));
      if (!p.instant) buttons.push(b);
    }
    if (acts) buttons.push(button("Back", () => { selected = null; showInfo(null); draw(); }));
    else if (prompt) buttons.push(...prompt.buttons.map((b) => button(b.label, b.act, b.main ? "main" : "")));
    if (openPile) buttons.push(button("Close pile", () => { openPile = null; draw(); }));
    dock.replaceChildren(status, ...rows, h("div.buttons", {}, buttons));
  }

  function tapCard(key) {
    const item = prompt?.pick?.items.find((x) => x.key === key);
    const [controller, location, sequence] = key.split("-").map(Number);
    showInfo(item?.card ?? prompt?.strip?.find((c) => cardKey(c) === key) ?? visible({ controller, location, sequence }));
    if (item) {
      const p = prompt.pick;
      if (p.instant) return p.done([key]);
      if (p.chosen.has(key)) p.chosen.delete(key);
      else { if (p.max === 1) p.chosen.clear(); if (p.chosen.size < p.max) p.chosen.add(key); }
    } else selected = selected === key ? null : key;
    draw();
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
    if (c.location === Loc.HAND) (d.type & FIELD ? [5] : five).forEach((i) => {
      if (i === 5 || !view.me.spells[i]) out.push({ el: at(me, Loc.SZONE, i), acts, plan: { place: [Loc.SZONE, i] } });
    });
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
  const nearest = (x, y) => {
    let best = null, least = 24; // pixels a drop may miss by
    for (const t of drag.drops) {
      const q = t.el.getBoundingClientRect(), far = Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom));
      if (far < least) { best = t; least = far; }
    }
    return best;
  };
  function press(e) {
    if (menu && !menu.contains(e.target)) { // leave the page's elements alone, so that this press can still become a click
      closeMenu(); dropGhost(); selected = null;
      for (const el of screen.querySelectorAll(".card.selected")) el.classList.remove("selected");
      if (!dock.contains(e.target)) drawDock();
    }
    const el = e.target.closest?.(".card.drags");
    if (el && !drag && e.button === 0 && e.isPrimary) drag = { el, key: el.dataset.key, id: e.pointerId, x: e.clientX, y: e.clientY, slack: e.pointerType === "mouse" ? 5 : 9 };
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
      showInfo(c);
      ghost = { key: drag.key, el: h("div.ghost", { "aria-hidden": "true" }, cardPicture(data, { code: c.code })) };
      ghost.el.style.setProperty("--w", `${width}px`);
      screen.append(ghost.el);
      drag.el.classList.add("lifted");
      drag.drops.forEach((t) => t.el.classList.add("drop"));
    }
    moveGhost(e.clientX, e.clientY);
    const over = nearest(e.clientX, e.clientY);
    if (over !== drag.over) { drag.over?.el.classList.remove("over"); over?.el.classList.add("over"); drag.over = over; }
  }
  const unmark = (d) => d.drops?.forEach((t) => t.el.classList.remove("drop", "over"));
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moving) { drag = null; return; }
    const d = drag, t = nearest(e.clientX, e.clientY);
    if (!t) return cancelDrag(true);
    drag = null; unmark(d);
    swallow = true; setTimeout(() => { swallow = false; }, 0); // the click that ends a drag is not a choice
    if (t.now) { dropGhost(); return t.acts[0].play(t.plan); }
    const q = t.el.getBoundingClientRect(), choose = (a) => { closeMenu(); a.play(t.plan); };
    moveGhost(q.x + q.width / 2, q.y + q.height / 2);
    selected = d.key;
    menu = h("div.drop-menu", { role: "group", "aria-label": "What to do with this card" }, t.acts.map((a, i) => button(a.label, () => choose(a), i ? "" : "main")), button("Cancel", unselect));
    screen.append(menu);
    // The first choice lands under the pointer, so it takes no further aiming.
    const first = menu.firstElementChild, fit = (v, size, room) => Math.max(8, Math.min(v, room - size - 8));
    menu.style.left = `${fit(e.clientX - menu.offsetWidth / 2, menu.offsetWidth, innerWidth)}px`;
    menu.style.top = `${fit(e.clientY - first.offsetTop - first.offsetHeight / 2, menu.offsetHeight, innerHeight)}px`;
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
  function ask(m, ctx) {
    view = ctx.view;
    const known = ctx.retries ? null : planned(m);
    if (known) return known;
    if (m.type === M.SELECT_CHAIN && !m.forced && (!m.selects.length || (!m.spe_count && !settings.askAlways))) return { type: R.SELECT_CHAIN, index: null };
    return new Promise((resolve) => {
      const reply = (answer) => { closeMenu(); prompt = null; selected = null; openPile = null; draw(); resolve(answer); };
      const refused = ctx.retries ? "That choice isn't allowed. Try another. " : "";
      prompt = question(m, ctx, reply);
      if (!prompt) return resolve(automatic(m));
      dropGhost();
      const message = prompt.message;
      prompt.message = () => refused + message();
      prompt.buttons ??= [];
      draw();
    });
  }

  function question(m, ctx, reply) {
    // `kind` says how a drag can start the action; without one it is only a button.
    const actions = new Map(), act = (c, label, answer, kind = null, more = {}) => {
      const k = cardKey(c);
      actions.set(k, [...(actions.get(k) ?? []), { label, kind, ...more, act: () => reply(answer), play: (where) => { plan = where && { ...where }; reply(answer); } }]);
    };
    const activateLabel = (c, all) => { const t = all.filter((x) => cardKey(x) === cardKey(c)).length > 1 ? text(c.description, c) : ""; return t ? `Activate: ${t}` : "Activate"; };
    // Choose cards. Ones on the table are picked there; anything else is laid out above the buttons.
    const pick = (selects, options) => {
      const items = selects.map((c, i) => ({ key: cardKey(c), i, card: visible(c) }));
      const loose = items.filter(({ card: c }) => !(c.location === Loc.HAND || c.location === Loc.MZONE || c.location === Loc.SZONE));
      return { strip: loose.length ? items.map((x) => x.card) : null,
        pick: { items, chosen: new Set(), ...options, done: (keys) => options.done(keys.map((k) => items.find((x) => x.key === k).i)) } };
    };
    const count = (min, max) => (min === max ? plural(min, "card") : min ? `${min} to ${max} cards` : `up to ${plural(max, "card")}`);
    const hinted = (fallback) => {
      const line = (ctx.hint || fallback).replace(/%ls/g, "it").replace(/\(s\)/g, (m.max ?? 1) > 1 ? "s" : "").replace(/^Select/, "Choose").replace("a face-up cards", "face-up cards");
      return source ? `${source}: ${line[0].toLowerCase()}${line.slice(1)}` : line;
    };

    switch (m.type) {
      case M.SELECT_IDLECMD: {
        const answer = (action, index = null) => ({ type: R.SELECT_IDLECMD, action, index });
        m.activates.forEach((c, i) => act(c, activateLabel(c, m.activates), answer(Idle.SELECT_ACTIVATE, i), "activate"));
        m.summons.forEach((c, i) => act(c, data.cards[c.code].level > 4 ? "Tribute Summon" : "Summon", answer(Idle.SELECT_SUMMON, i), "summon"));
        m.special_summons.forEach((c, i) => act(c, "Special Summon", answer(Idle.SELECT_SPECIAL_SUMMON, i), "special"));
        m.monster_sets.forEach((c, i) => act(c, data.cards[c.code].level > 4 ? "Tribute Set" : "Set", answer(Idle.SELECT_MONSTER_SET, i), "summon"));
        m.spell_sets.forEach((c, i) => act(c, "Set", answer(Idle.SELECT_SPELL_SET, i), "set"));
        m.pos_changes.forEach((c, i) => { const now = lookup(c); act(c, isFaceDown(now.position) ? "Flip Summon" : now.position & Pos.ATTACK ? "Switch to defense" : "Switch to attack", answer(Idle.SELECT_POS_CHANGE, i)); });
        const phases = { [BATTLE]: m.to_bp && (() => reply(answer(Idle.TO_BP))), [END]: m.to_ep && (() => reply(answer(Idle.TO_EP))) };
        return { actions, phases, message: () => { const c = selected && actions.has(selected) && visible(keyed(selected)); return c ? `${nameOf(c)}: what do you want to do?` : actions.size ? "Your move. Drag an outlined card onto the board or choose it, or pick the next phase." : "No cards to play. Pick the next phase."; } };
      }
      case M.SELECT_BATTLECMD: {
        const answer = (action, index = null) => ({ type: R.SELECT_BATTLECMD, action, index });
        const open = !view.opp.monsters.some(Boolean);
        m.attacks.forEach((c, i) => act(c, open ? "Attack directly" : "Attack", answer(Battle.SELECT_BATTLE, i), "attack", { direct: c.can_direct }));
        m.chains.forEach((c, i) => act(c, activateLabel(c, m.chains), answer(Battle.SELECT_CHAIN, i), "activate"));
        const phases = { [MAIN2]: m.to_m2 && (() => reply(answer(Battle.TO_M2))), [END]: m.to_ep && (() => reply(answer(Battle.TO_EP))) };
        return { actions, phases, message: () => (selected && actions.has(selected) ? `${nameOf(visible(keyed(selected)))}: attack?` : m.attacks.length ? "Battle. Drag an outlined monster onto its target, or choose it." : "No attacks left. Pick the next phase.") };
      }
      case M.SELECT_CHAIN: {
        m.selects.forEach((c, i) => act(c, activateLabel(c, m.selects), { type: R.SELECT_CHAIN, index: i }, "activate"));
        const buttons = m.selects.map((c, index) => { const t = activateLabel(c, m.selects).slice(8); return { label: `Activate ${nameOf(c)}${t}`, act: () => reply({ type: R.SELECT_CHAIN, index }) }; });
        if (!m.forced) buttons.push({ label: "Don't respond", main: true, act: () => reply({ type: R.SELECT_CHAIN, index: null }) });
        return { actions, buttons, message: () => (m.forced ? "Choose which effect goes first." : `${lastEvent ? `${lastEvent}. ` : ""}Do you want to respond?`) };
      }
      case M.SELECT_CARD: {
        const p = pick(m.selects, { max: m.max, valid: (x) => x.length >= Math.max(1, m.min) && x.length <= m.max, done: (x) => reply({ type: R.SELECT_CARD, indicies: x.sort((a, b) => a - b) }) });
        return { ...p, buttons: m.can_cancel ? [{ label: "Cancel", act: () => reply({ type: R.SELECT_CARD, indicies: null }) }] : [],
          message: () => m.max > 1 ? `${hinted("Choose cards")} (${count(m.min, m.max)}, ${prompt.pick.chosen.size} chosen)` : hinted("Choose a card") };
      }
      case M.SELECT_TRIBUTE: {
        const p = pick(m.selects, { max: m.max, confirm: "Tribute", valid: (x) => x.length <= m.max && sum(x.map((i) => m.selects[i].release_param)) >= m.min, done: (x) => reply({ type: R.SELECT_TRIBUTE, indicies: x }) });
        if (m.selects.some((c) => cardKey(c) === plan?.tribute)) p.pick.chosen.add(plan.tribute); // dropped onto it
        return { ...p, buttons: m.can_cancel ? [{ label: "Cancel", act: () => reply({ type: R.SELECT_TRIBUTE, indicies: null }) }] : [], message: () => `Choose ${plural(m.min, "monster")} to Tribute` };
      }
      case M.SELECT_SUM: {
        const value = (c) => c.amount & 0xffff;
        const p = pick(m.selects, { max: m.selects.length, valid: (x) => sumIsValid(m, x), done: (x) => reply({ type: R.SELECT_SUM, indicies: x.sort((a, b) => a - b) }) });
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
        return { buttons: [{ label: "Yes", main: true, act: () => reply({ type, yes: true }) }, { label: "No", act: () => reply({ type, yes: false }) }], message: () => asked };
      }
      case M.SELECT_OPTION:
        return { buttons: m.options.map((o, index) => ({ label: text(o) || `Option ${index + 1}`, act: () => reply({ type: R.SELECT_OPTION, index }) })), message: () => hinted("Choose one") };
      case M.SELECT_POSITION: {
        const names = [[Pos.FACEUP_ATTACK, "Attack position"], [Pos.FACEUP_DEFENSE, "Defense position"], [Pos.FACEDOWN_DEFENSE, "Face-down defense"], [Pos.FACEDOWN_ATTACK, "Face-down attack"]];
        return { buttons: names.filter(([p]) => m.positions & p).map(([position, label], i) => ({ label, main: !i, act: () => reply({ type: R.SELECT_POSITION, position }) })), message: () => `Choose a position for ${nameOf(m)}` };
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
        const names = Object.values(data.cards).filter((d) => !(d.type & 0x4000)).sort((a, b) => a.name.localeCompare(b.name)), results = h("div.buttons");
        const search = h("input", { type: "search", id: "card-search", "aria-label": "Card name", placeholder: "Type a card name", autocomplete: "off", oninput: () => list() });
        const list = () => results.replaceChildren(...names.filter((d) => d.name.toLowerCase().includes(search.value.trim().toLowerCase())).slice(0, 8)
          .map((d) => button(d.name, () => reply({ type: R.ANNOUNCE_CARD, card: d.alias || d.id }))));
        list();
        return { extra: h("div.search", {}, search, results), message: () => "Declare a card name" };
      }
      default: return null; // zones, sorting and counters: automatic() decides
    }
  }
  const keyed = (key) => { const [controller, location, sequence] = key.split("-").map(Number); return { controller, location, sequence }; };

  // ---- Events --------------------------------------------------------------------------------
  let lastEvent = "", source = ""; // `source`: the card whose effect is being used
  const say = (line, cls = "") => { log.push(line); lastEvent = line; history.append(h("li", { class: cls }, line)); history.scrollTop = history.scrollHeight; };
  const wait = (ms) => new Promise((done) => {
    const t = setTimeout(done, ms * (settings.fast ? 0.35 : 1));
    skipWait = () => { clearTimeout(t); done(); };
  });
  async function announce(line, code, ms) {
    callout.replaceChildren(...(code ? [h("span.picture", {}, cardPicture(data, { code }))] : []), h("span", {}, line));
    callout.hidden = false;
    await wait(ms);
    callout.hidden = true;
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const spot = (c) => screen.querySelector(`[data-key="${cardKey(c)}"]`) ?? screen.querySelector(`[data-zone="${cardKey(c)}"]`) ?? screen.querySelector(`[data-pile="${c.controller}-${c.location}"]`);
  function glide(from, c) { // slide a card from where it was to where it is now
    const el = spot(c);
    if (!from || !el || still.matches) return;
    const to = el.getBoundingClientRect(), x = from.x + from.width / 2 - to.x - to.width / 2, y = from.y + from.height / 2 - to.y - to.height / 2;
    el.animate([{ translate: `${x}px ${y}px`, zIndex: 5 }, { translate: "0 0", zIndex: 5 }], { duration: settings.fast ? 120 : 260, easing: "ease-out" });
  }
  async function lunge(m) {
    const a = spot(m.card), b = m.target ? spot(m.target) : screen.querySelector(`[data-lp="${1 - m.card.controller}"]`);
    if (a && b && !still.matches) {
      const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x = (q.x + q.width / 2 - p.x - p.width / 2) * 0.8, y = (q.y + q.height / 2 - p.y - p.height / 2) * 0.8;
      a.animate([{ translate: "0 0", zIndex: 5 }, { translate: `${x}px ${y}px`, zIndex: 5, offset: 0.45 }, { translate: "0 0", zIndex: 5 }], { duration: settings.fast ? 200 : 480, easing: "ease-in-out" });
    }
    await wait(520);
  }
  function lifeChange(p, amount) {
    const el = screen.querySelector(`[data-lp="${p}"]`);
    el?.append(h("em", { class: amount < 0 ? "down" : "up" }, `${amount < 0 ? "−" : "+"}${Math.abs(amount)}`));
  }
  // Someone shows cards: put them on the table until the player has read them.
  const reveal = (cards, line) => new Promise((resolve) => {
    const strip = cards.map((c, i) => ({ ...c, sequence: 100 + i, position: Pos.FACEUP_ATTACK }));
    prompt = { strip, message: () => line, buttons: [{ label: "Continue", main: true, act: () => { prompt = null; draw(); resolve(); } }] };
    draw();
  });

  async function onEvents(events, now) {
    if (quitting) return;
    const from = new Map(events.filter((m) => m.type === M.MOVE).map((m) => [m, (ghost?.key === cardKey(m.from) ? ghost.el.firstElementChild : spot(m.from))?.getBoundingClientRect()]));
    if (from.size) dropGhost();
    view = now;
    draw();
    for (const m of events) {
      if (quitting) return;
      const mine = m.player === me, theirs = m.controller === 1 - me;
      switch (m.type) {
        case M.NEW_TURN: seen.clear(); say(`Turn ${view.turn}: ${m.player === me ? "your turn" : `${cpu.name}'s turn`}`, "turn"); await announce(mine ? "Your turn" : `${cpu.name}'s turn`, 0, 700); break;
        case M.DRAW: say(`${verb(m.player, "draw", "draws")} ${plural(m.drawn.length, "card")}`); await wait(200); break;
        case M.MOVE: {
          glide(from.get(m), m.to);
          if (m.from.location === Loc.HAND && m.from.controller !== me) seen.clear();
          const card = data.cards[m.card]?.name, away = m.to.location === Loc.GRAVE || m.to.location === Loc.REMOVED;
          if (card && away) {
            const how = m.reason & DESTROYED ? "is destroyed" : m.reason & TRIBUTED ? "is Tributed" : m.reason & DISCARDED ? "is discarded" : m.to.location === Loc.REMOVED ? "is banished" : "";
            if (how) { say(`${card} ${how}`); await wait(260); }
          }
          break;
        }
        case M.SET: say(`${verb(m.controller, "set", "sets")} ${theirs ? "a card" : nameOf(m)}`); await wait(theirs ? 450 : 100); break;
        case M.SUMMONING: case M.SPSUMMONING: case M.FLIPSUMMONING: {
          const how = m.type === M.SUMMONING ? "Summon" : m.type === M.SPSUMMONING ? "Special Summon" : "Flip Summon";
          say(`${verb(m.controller, how, `${how}s`)} ${nameOf(m)}`);
          await (theirs ? announce(lastEvent, m.code, 900) : wait(200)); break;
        }
        case M.CHAINING: source = nameOf(m); say(`${verb(m.triggering_controller, "activate", "activates")} ${nameOf(m)}`); await announce(lastEvent, m.code, m.triggering_controller === me ? 650 : 1200); break;
        case M.CHAIN_NEGATED: case M.CHAIN_DISABLED: say("The effect is negated"); await announce(lastEvent, 0, 700); break;
        case M.ATTACK: say(`${nameOf(lookup(m.card))} attacks ${m.target ? nameOf(lookup(m.target)) : m.card.controller === me ? `${cpu.name} directly` : "you directly"}`); await lunge(m); break;
        case M.DAMAGE: case M.PAY_LPCOST: say(m.type === M.DAMAGE ? `${verb(m.player, "take", "takes")} ${m.amount} damage` : `${verb(m.player, "pay", "pays")} ${m.amount} life points`, "damage"); lifeChange(m.player, -m.amount); await wait(600); break;
        case M.RECOVER: say(`${verb(m.player, "gain", "gains")} ${m.amount} life points`); lifeChange(m.player, m.amount); await wait(500); break;
        case M.TOSS_COIN: say(`Coin toss: ${m.results.map((x) => (x ? "heads" : "tails")).join(", ")}`); await announce(lastEvent, 0, 900); break;
        case M.TOSS_DICE: say(`Dice roll: ${m.results.join(", ")}`); await announce(lastEvent, 0, 900); break;
        case M.CHAIN_END: source = ""; break;
        case M.SHUFFLE_HAND: if (!mine) seen.clear(); break;
        case M.CONFIRM_CARDS: case M.CONFIRM_DECKTOP: {
          const shown = m.type === M.CONFIRM_DECKTOP ? m.cards : mine ? m.cards.filter((c) => c.controller !== me) : [];
          if (!shown.length) break;
          shown.forEach((c) => { if (c.location === Loc.HAND && c.controller !== me) seen.set(cardKey(c), c.code); });
          await reveal(shown, `${shown[0].controller === me ? "Your" : `${cpu.name}'s`} ${plural(shown.length, "card")} revealed`); break;
        }
        case M.WIN: winReason = m.reason; break;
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
  const duel = hostDuel({ data, decks, human: me, skill: cpu.skill, ask, onEvents, onStuck: (value) => { stuck = value; if (value) drawDock(); else draw(); } });
  const keys = (e) => {
    if (e.key === "Escape" && !document.querySelector("dialog[open]") && (drag?.moving || selected || openPile)) { cancelDrag(); unselect(); }
  };
  const on = (type, f, options = {}) => window.addEventListener(type, f, { signal: listening.signal, ...options });
  on("keydown", keys); on("pointerdown", press); on("pointermove", move); on("pointerup", release); on("pointercancel", () => cancelDrag()); on("blur", () => cancelDrag());
  on("click", (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, { capture: true });
  try {
    const r = await duel.run();
    if (!r) return { result: left, turns: view?.turn ?? 0, record: duel.record };
    if (r.problems.length) console.warn("Engine reported:", r.problems);
    const result = r.winner === me ? "win" : r.winner === 1 - me ? "loss" : r.winner === null ? "error" : "draw";
    return { result, turns: r.turns, lp: [r.lp[me], r.lp[1 - me]], reason: winReason, stopped: r.stopped, record: duel.record };
  } catch (e) {
    console.error(e);
    return { result: e.blocked ? "blocked" : "error", detail: e.message, record: duel.record };
  } finally { listening.abort(); }
}
