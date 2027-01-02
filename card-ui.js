// Shared interface helpers: building elements, drawing cards, reading card facts.
import { Loc, Pos, isFaceDown } from "./engine.js";
import { icon } from "./icons.js";

export function h(tag, props = {}, ...children) {
  const [name, ...classes] = tag.split(".");
  const el = document.createElement(name);
  if (classes.length) el.className = classes.join(" ");
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.classList.add(...v.split(" ").filter(Boolean));
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

// A prestige level as a star and a number, or nothing before the first.
export const prestigeBadge = (level) => (level ? h("span.prestige", { role: "img", "aria-label": `Prestige ${level}`, title: `Prestige ${level}` }, `★${level}`) : null);

// The game's name, as the player sees it.
export const NAME = "Last Draw";

const TYPE = { MONSTER: 1, SPELL: 2, TRAP: 4, EFFECT: 0x20, FUSION: 0x40, RITUAL: 0x80, SYNCHRO: 0x2000, TOKEN: 0x4000 };
export const isMonster = (d) => (d.type & TYPE.MONSTER) !== 0;
export const kindOf = (d) => d.type & TYPE.SPELL ? "spell" : d.type & TYPE.TRAP ? "trap" : d.type & TYPE.FUSION ? "fusion"
  : d.type & TYPE.SYNCHRO ? "synchro" : d.type & TYPE.RITUAL ? "ritual" : d.type & TYPE.TOKEN ? "token" : d.type & TYPE.EFFECT ? "effect" : "normal";
const bitNames = (data, mask, first) => {
  const n = BigInt(mask), out = [];
  for (let i = 0n; i < 32n; i++) if (n & (1n << i)) out.push(data.system[first + Number(i)]);
  return out;
};
export const raceName = (data, race) => bitNames(data, race, 1020).join(" ");
export const attributeName = (data, a) => bitNames(data, a, 1010).join(" ");
export const stat = (n) => (n < 0 ? "?" : n);
// Each fact about a card has its own box, and the ones compared most have their own colour (style.css).
const chip = (text, cls, ...before) => h("span.chip", { class: cls }, ...before, text);
export const cardTags = (data, d) => {
  if (!isMonster(d)) {
    const sub = [[0x10000, "Quick-Play"], [0x20000, "Continuous"], [0x40000, "Equip"], [0x80000, "Field"], [0x100000, "Counter"], [0x80, "Ritual"]]
      .find(([bit]) => d.type & bit)?.[1] ?? "Normal";
    const kind = d.type & TYPE.SPELL ? "Spell" : "Trap";
    return h("p.tags", {}, chip(kind, kind.toLowerCase()), " ", chip(sub));
  }
  const attr = attributeName(data, d.attribute);
  const extra = [[0x40, "Fusion"], [0x80, "Ritual"], [0x2000, "Synchro"], [0x4000, "Token"], [0x200, "Spirit"], [0x400, "Union"], [0x800, "Gemini"], [0x1000, "Tuner"], [0x400000, "Toon"], [0x200000, "Flip"], [0x20, "Effect"]].filter(([bit]) => d.type & bit).map(([, n]) => n);
  const chips = [chip(`${d.level}`, "level", h("span.sr", {}, "Level "), h("span", { "aria-hidden": "true" }, "\u2605 ")), chip(attr, attr.toLowerCase()),
    chip(raceName(data, d.race)), ...extra.map((n) => chip(n, n.toLowerCase()))];
  return h("p.tags", {}, ...chips.flatMap((c) => [c, " "]));
};
// ATK and DEF. `now` holds what they are on the field, where a change from the printed number is marked.
export const cardNumbers = (d, now = d) => (isMonster(d) ? h("div.numbers", {}, ...["atk", "def"].map((key) => h("p", { class: key }, `${key.toUpperCase()} `, h("b", {}, `${stat(now[key])}`),
  now[key] !== d[key] ? h("small", { class: now[key] > d[key] ? "up" : "down" }, ` printed ${stat(d[key])}`) : null))) : null);
// A card's text, with what it says in brackets set back. The "(s)" of a plural stays as it is.
export const cardText = (d, props = {}) => h("p.text", props, ...d.desc.replace(/\r/g, "").split(/(\([^)]{3,}\))/).map((part, i) => (i % 2 ? h("span.note", {}, part) : part)));

// One glyph per attribute or card kind. It stands in for the picture when images don't load.
const GLYPH = {
  1: "M4 36 14 14l8 12 7-9 9 19z",                                                    // earth: peaks
  2: "M20 4c8 11 12 17 12 23a12 12 0 0 1-24 0c0-6 4-12 12-23z",                       // water: drop
  4: "M21 3c1 9 12 13 12 23a13 13 0 0 1-26 0c0-6 4-9 6-14 2 3 3 5 3 8 4-4 6-9 5-17z", // fire: flame
  8: "M4 13h20a5 5 0 1 0-5-5h4a1 1 0 1 1 1 1H4zM4 18h27a6 6 0 1 1-6 6h4a2 2 0 1 0 2-2H4zM4 27h15a5 5 0 1 1-5 5h4a1 1 0 1 0 1-1H4z", // wind
  16: "M20 2l4 11 10-5-5 10 10 3-10 4 5 10-10-5-4 9-4-9-10 5 5-10-10-4 10-3-5-10 10 5z", // light: star
  32: "M27 4a17 17 0 1 0 9 25A15 15 0 0 1 27 4z",                                     // dark: moon
  spell: "M20 3l5 12 12 5-12 5-5 12-5-12-12-5 12-5z",
  trap: "M5 8h30l-6 24H11zM12 13l3 14h10l3-14z",
};
function glyph(d) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("viewBox", "0 0 40 40"); svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", GLYPH[isMonster(d) ? d.attribute : kindOf(d)] ?? GLYPH.spell); path.setAttribute("fill-rule", "evenodd");
  svg.append(path);
  return svg;
}

const faces = new WeakMap(); // the card each drawn face shows, for reading it under the mouse
// Pictures come from another site and may be blocked, so a drawn card always sits underneath.
const broken = new Set();
export function cardFace(d) {
  const face = h("span.face", { class: kindOf(d) }, h("span.name", {}, d.name), h("span.art", {}, glyph(d)));
  if (d.img && !broken.has(d.img)) {
    const img = h("img", { src: d.img, alt: "", draggable: "false", referrerpolicy: "no-referrer" });
    img.addEventListener("error", () => { broken.add(d.img); img.remove(); });
    face.append(img);
  }
  faces.set(face, d);
  return face;
}
// A duelist's portrait: their own picture where there is one (`src`), else the art of one card, cut out of its
// picture. The drawn glyph is underneath for when neither can load.
export function portrait(d, src) {
  const at = h("span.portrait", { class: kindOf(d), "aria-hidden": "true" }, glyph(d));
  const show = (url, cls, otherwise) => {
    if (!url || broken.has(url)) return otherwise?.();
    const img = h("img", { src: url, class: cls, alt: "", draggable: "false", referrerpolicy: "no-referrer" });
    img.addEventListener("error", () => { broken.add(url); img.remove(); otherwise?.(); });
    at.append(img);
  };
  show(src, "person", () => show(d.img, "art"));
  return at;
}
// A booster pack or starter deck. The photo of the real product comes from another site; underneath is our own
// design, a foil pack or a deck box with a card from the set on the front, for when the photo can't load.
export function productArt(data, set, coverId, kind) {
  const art = h("span.product", { class: kind, "aria-hidden": "true" },
    h("span.wrap", {}, cardFace(data.cards[coverId]), h("span.label", {}, set.replace(/^(Starter Deck|Special pack|Structure Deck): | Structure Deck\b| \(TCG\)/g, ""))));
  const { src, crop, clip } = data.art[set] ?? {}; // the special packs have no photo
  if (src && !broken.has(src)) {
    const img = h("img.photo", { src, alt: "", draggable: "false", referrerpolicy: "no-referrer" });
    img.addEventListener("error", () => { broken.add(src); img.remove(); });
    img.addEventListener("load", () => art.classList.add("loaded"));
    art.append(crop ? cut(img, crop, clip) : img);
  }
  return art;
}
// Shows only the part of a photo inside its white border, as large as fits the 132 by 200 space for product art. A box
// seen at an angle still has white around it there, which `clip` cuts off.
function cut(img, [width, height, left, top, right, bottom], clip = "") {
  const w = width - left - right, t = height - top - bottom, frame = h("span.cut", {}, img), percent = (n) => `${n * 100}%`;
  Object.assign(frame.style, { width: `${Math.min(132, (200 * w) / t)}px`, aspectRatio: `${w} / ${t}`, clipPath: clip });
  Object.assign(img.style, { width: percent(width / w), height: percent(height / t), left: percent(-left / w), top: percent(-top / t) });
  return frame;
}
export const cardBack = () => h("span.back");

// A card as `context.view` describes it. Hidden cards have no code, so they can only show a back.
export function cardPicture(data, c) {
  if (!c.code) return cardBack();
  const face = cardFace(data.cards[c.code]);
  if (c.location & (Loc.MZONE | Loc.SZONE) && isFaceDown(c.position)) face.classList.add("set");
  return face;
}
// A card standing the way a choice would put it, for that choice's button: upright in Attack Position, sideways in
// Defense Position, on its back when face-down. The button's label says it in words, so the picture has none.
export function stance(data, code, position) {
  const card = isFaceDown(position) ? cardBack() : cardFace(data.cards[code]);
  card.querySelector(".name")?.remove();
  return h("span.stance", { class: position & Pos.ATTACK ? "" : "sideways", "aria-hidden": "true" }, card);
}
export const positionText = (c) => c.position & Pos.FACEDOWN ? "face-down" : c.position & Pos.ATTACK ? "attack position" : "defense position";

// The right button is a control of the game: the browser's own menu is switched off (ui.js). A long press on a touch
// screen raises the same event, and does nothing.
export const rightClick = (act) => (e) => { e.preventDefault(); if (e.pointerType !== "touch") act(); };

export function dialog(title, ...body) {
  const d = h("dialog", { "aria-label": title }, h("h2", {}, title), ...body);
  d.addEventListener("close", () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}
const details = (data, c) => [h("div.picture", {}, cardFace(c)),
  h("div.words", {}, h("h3", {}, c.name), cardTags(data, c), cardNumbers(c), cardText(c))];
// A mouse resting on a card or on its name in the log, anywhere in the game, shows all of it beside the card. Only faces that are drawn can
// be read, so a card the player may not see stays hidden. Left alone: places that already show the card's text, the
// pictures of packs and deck boxes, and the duel where it has its own column of card details.
const READ_ALREADY = ".peek, .card-panel, .read-card, .info, .product";
export function hoverCards(data) {
  // A popover, so that it shows over an open dialog too.
  const peek = h("div.peek", { popover: "manual", "aria-hidden": "true" });
  const column = matchMedia("(min-width: 900px) and (min-height: 501px)"); // the duel's own card details (style.css)
  let on = null;
  const hide = () => { on = null; if (peek.matches(":popover-open")) peek.hidePopover(); };
  const show = (face) => {
    hide(); on = face;
    if (!peek.isConnected) document.body.append(peek);
    peek.replaceChildren(...details(data, faces.get(face))); peek.classList.remove("long"); peek.showPopover();
    if (peek.scrollHeight > peek.clientHeight) peek.classList.add("long");
    // To the right of the card if it fits there, otherwise to its left, and always inside the window.
    const at = face.getBoundingClientRect(), { offsetWidth: w, offsetHeight: t } = peek;
    peek.style.left = `${Math.max(8, at.right + 10 + w <= innerWidth ? at.right + 10 : at.left - 10 - w)}px`;
    peek.style.top = `${Math.max(8, Math.min(at.top, innerHeight - t - 8))}px`;
  };
  addEventListener("pointerover", (e) => {
    const face = e.pointerType === "mouse" && !e.buttons ? e.target.closest?.(".face, .cardname") : null;
    if (!face || !faces.has(face) || face.closest(READ_ALREADY) || (column.matches && face.closest("main.duel"))) return hide();
    if (face !== on) show(face);
  });
  // Pressing, typing, scrolling or leaving the window puts it away, and so does the card going from the screen.
  for (const type of ["pointerdown", "keydown", "scroll", "blur"]) addEventListener(type, hide, true);
  addEventListener("pointermove", () => { if (on && !on.isConnected) hide(); });
  document.documentElement.addEventListener("pointerleave", hide);
}
// Reading cards in a list without keeping room for it: choosing one opens a panel with its art and text.
// `panel` goes in the same box as the list.
export function cardPreview(data) {
  const panel = h("aside.card-panel", { hidden: true, "aria-label": "Card details" });
  let chosen = null;
  const close = () => { panel.hidden = true; chosen?.focus({ preventScroll: true }); };
  // `copies`, if given, is how many of the card the player has: it goes on the card as a badge.
  const card = (c, copies) => h("button.card", { type: "button", "aria-label": copies ? `${c.name}, you have ${copies}` : copies === 0 ? `${c.name}, missing` : c.name,
    onclick: (e) => show(c, e.currentTarget) }, cardFace(c), copies ? h("span.copies", { "aria-hidden": "true" }, `${copies}`) : null);
  const show = (c, from) => {
    chosen = from;
    panel.replaceChildren(button("Close card", close), ...details(data, c)); panel.hidden = false;
  };
  // Puts the panel in a dialog, where Escape puts the card away first, and only then the dialog.
  const attach = (d) => {
    d.append(panel);
    d.addEventListener("cancel", (e) => { if (!panel.hidden) { e.preventDefault(); close(); } });
  };
  return { card, show, attach, close };
}
// A line of the duel log. `parts` holds its words, with { code } where it names a card: that name is a button in the
// colour of the card's frame. Choosing it calls `read`, and `look` when the mouse or the keyboard only rests on it.
export function logLine(data, { parts, cls }, { read, look }) {
  return h("li", { class: cls }, parts.map((part) => {
    if (typeof part === "string") return part;
    const d = data.cards[part.code];
    const name = h("button.cardname", { type: "button", class: kindOf(d), onclick: () => read(d, name),
      onmouseenter: () => look?.(d), onfocus: () => { if (name.matches(":focus-visible")) look?.(d); } }, d.name);
    faces.set(name, d); // so that hoverCards shows it, as it does a card's face
    return name;
  }));
}
// A window of cards under headings, to read through. `groups` holds [heading, cards] pairs. With `owned`, a card's id to
// how many of it the player has, each card shows that number, and the ones the player lacks are dimmed. `note` goes on top.
export function cardList(data, title, groups, buttons = (close) => [button("Close", close, "main")], { note = null, owned = null } = {}) {
  const preview = cardPreview(data);
  const item = (c) => {
    const copies = owned?.(c.id);
    return h("li", { class: copies === 0 ? "missing" : "" }, preview.card(c, copies));
  };
  const d = dialog(title, note ? h("p.quiet", {}, note) : "", h("div.scroll", {}, groups.flatMap(([label, cards]) => [h("h3", {}, label), cards.length
    ? h("ul.cards", {}, [...cards].sort((a, b) => b.atk - a.atk || a.name.localeCompare(b.name)).map(item))
    : h("p.quiet", {}, "None")])), h("div.buttons", {}, buttons(() => d.close())));
  d.classList.add("wide");
  preview.attach(d);
}
// The cards a ban list restricts.
export function showBanList(data, list) {
  const at = (n) => Object.entries(list.limits).filter(([, limit]) => limit === n).map(([id]) => data.cards[id]);
  cardList(data, `${list.name} ban list`, [["Forbidden", at(0)], ["Limited to 1", at(1)], ["Limited to 2", at(2)]]);
}
// A row of tabs. `entries` are [key, label]; a tab's id is `tab-<key>`, so focus can be put back after a redraw.
export const tabBar = (label, entries, current, pick) => h("div.tabs", { role: "tablist", "aria-label": label },
  entries.map(([key, name]) => h("button", { type: "button", role: "tab", id: `tab-${key}`, "aria-selected": String(current === key), onclick: () => pick(key) }, name)));
// A choice from a list, drawn by us in place of the browser's own. `options` holds [value, label] pairs, which may
// add a count to show at the right, and { group, options } headings. The list opens in the top layer, so no panel can clip it.
export function dropdown({ id, label, value, options, onpick }) {
  const flat = options.flatMap((o) => o.options ?? [o]);
  let current = String(value);
  const [, first = "", count] = flat.find(([v]) => String(v) === current) ?? [];
  const shown = h("span", {}, first), tally = count ? h("span.tally", {}, count) : null;
  const named = (text, count) => `${label}: ${text}${count ? `, ${count}` : ""}`;
  const list = h("div.choices", { id: `${id}-list`, popover: "auto", role: "listbox", "aria-label": label });
  const toggle = h("button.dropdown", { type: "button", id, popovertarget: `${id}-list`, "aria-haspopup": "listbox", "aria-expanded": "false", "aria-label": named(first, count) }, shown, tally);
  const close = () => { list.hidePopover(); toggle.focus({ preventScroll: true }); };
  const choice = ([v, text, count]) => h("button", { type: "button", role: "option", tabindex: -1, "data-value": v, onclick: () => {
    current = String(v); shown.textContent = text; if (tally) tally.textContent = count; toggle.setAttribute("aria-label", named(text, count)); close(); onpick(current);
  } }, h("span", {}, text), count ? h("span.tally", {}, count) : null);
  list.append(...options.map((o) => (o.group ? h("div", { role: "group", "aria-label": o.group }, h("p", { "aria-hidden": "true" }, o.group), o.options.map(choice)) : choice(o))));
  const choices = () => [...list.querySelectorAll("[role=option]")];
  list.addEventListener("toggle", (e) => {
    const isOpen = e.newState === "open";
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (!isOpen) return;
    for (const c of choices()) c.setAttribute("aria-selected", String(c.dataset.value === current));
    // Below the button if the list fits there, otherwise above it, and never off the window.
    const at = toggle.getBoundingClientRect(), below = innerHeight - at.bottom - 12, above = at.top - 12;
    list.style.minWidth = `${at.width}px`; list.style.maxHeight = "";
    const want = Math.min(list.scrollHeight + 2, 360), up = below < want && above > below, height = Math.min(want, up ? above : below);
    list.style.maxHeight = `${height}px`;
    list.style.top = `${up ? at.top - height - 4 : at.bottom + 4}px`;
    list.style.left = `${Math.max(8, Math.min(at.left, innerWidth - list.offsetWidth - 8))}px`;
    (choices().find((c) => c.dataset.value === current) ?? choices()[0])?.focus();
  });
  list.addEventListener("keydown", (e) => {
    const all = choices(), at = all.indexOf(document.activeElement), letter = e.key.length === 1 && e.key !== " " ? e.key.toLowerCase() : null;
    const to = e.key === "ArrowDown" ? all[at + 1] : e.key === "ArrowUp" ? all[at - 1] : e.key === "Home" ? all[0] : e.key === "End" ? all.at(-1)
      : letter ? [...all.slice(at + 1), ...all].find((c) => c.textContent.toLowerCase().startsWith(letter)) : null;
    if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); close(); return; } // the panel behind stays open
    if (to || e.key.startsWith("Arrow")) e.preventDefault();
    to?.focus();
  });
  return h("span.select", {}, toggle, list);
}
// A starter deck's name, with a magnifying glass beside it that shows its cards.
export const lookButton = (name, look) => h("button.look", { type: "button", "aria-label": `See the cards in ${name}`, title: "See the cards", onclick: look }, icon("look"));
export const deckName = (name, look, heading = "h2") => h("div.deck-name", {}, h(heading, {}, name), lookButton(name, look));
export const button = (label, onclick, cls = "") => h("button.act", { type: "button", class: cls, onclick }, label);
// Asks before something that can't be taken back. The keyboard starts on the way out.
export function confirmDialog({ title, text, yes, no = "Cancel", cls = "main", sound, act }) {
  const go = button(yes, () => { d.close(); act(); }, cls), back = button(no, () => d.close()), d = dialog(title, h("p", {}, text), h("div.buttons", {}, go, back));
  if (sound !== undefined) go.dataset.sound = sound;
  back.focus();
}
// What a deck holds, in a sentence: the same wherever a starter deck is chosen.
export function deckFacts(data, deck) {
  const cards = [...deck.main, ...deck.extra].map((id) => data.cards[id]), count = (bit) => cards.filter((c) => c.type & bit).length;
  const lead = cards.filter(isMonster).sort((a, b) => b.atk - a.atk || b.def - a.def)[0];
  return `${count(1)} monsters, ${count(2)} Spells and ${count(4)} Traps, led by ${lead.name}.`;
}
