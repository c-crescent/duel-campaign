// Entry point: deck choice, menu and result screens. The duel itself is in duel-ui.js.
import { newSave, randomDeck } from "./campaign.js";
import { button, cardFace, dialog, h, isMonster, typeLine } from "./card-ui.js";
import { campaign } from "./campaign-ui.js";
import { playDuel } from "./duel-ui.js";
import { saveRecord } from "./engine.js";

const data = JSON.parse(document.getElementById("data").textContent), root = document.getElementById("app");
const KEY = "ygo-campaign-settings", settings = { fast: false, askAlways: false, deck: 0, rival: 1 };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY))); } catch { /* storage may be blocked */ }
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* play on without it */ } };

const SITE = "https://c-crescent.github.io/duel-campaign/";
const CPU_SKILL = 1;
const decks = data.starters.map((set) => {
  const deck = newSave(data, set).deck, cards = [...deck.main, ...deck.extra].map((id) => data.cards[id]);
  const count = (bit) => cards.filter((c) => c.type & bit).length;
  return { set, name: set.replace("Starter Deck: ", ""), deck, cards, monsters: count(1), spells: count(2), traps: count(4), strength: data.strengths[set],
    stars: cards.filter(isMonster).sort((a, b) => b.atk - a.atk || b.def - a.def).slice(0, 3) };
});
if (!decks[settings.deck]) settings.deck = 0;
if (!decks[settings.rival]) settings.rival = settings.deck ? 0 : 1;

function showCards(deck, title = `${deck.name} starter deck`, buttons = (close) => [button("Close", close, "main")]) {
  const read = h("div.read", { "aria-live": "polite" }, h("p.quiet", {}, "Choose a card to read it."));
  const group = (label, bit) => [h("h3", {}, label), h("ul.cards", {}, deck.cards.filter((c) => c.type & bit).sort((a, b) => b.atk - a.atk || a.name.localeCompare(b.name)).map((c) =>
    h("li", {}, h("button.card", { type: "button", "aria-label": c.name, onclick: () => read.replaceChildren(h("h3", {}, c.name),
      h("p.type", {}, `${typeLine(data, c)}${isMonster(c) ? `. ATK ${c.atk}, DEF ${c.def}` : ""}`), h("p.text", {}, c.desc)) }, cardFace(c)))))];
  const d = dialog(title, read, h("div.scroll", {}, ...group("Monsters", 1), ...group("Spells", 2), ...group("Traps", 4)), h("div.buttons", {}, buttons(() => d.close())));
  d.classList.add("wide");
}

// Until the shop and deck editor exist, this is how the rest of the cards can be played: both sides get
// a random deck of one era.
const ERAS = ["Duel Monsters", "GX", "5D's"];
function deal(era) {
  const made = () => {
    const deck = randomDeck(data, era, Math.random), cards = [...deck.main, ...deck.extra].map((id) => data.cards[id]);
    return { name: `Random ${ERAS[era - 1]}`, deck, cards, stars: cards.filter(isMonster).sort((a, b) => b.atk - a.atk || b.def - a.def).slice(0, 3) };
  };
  const you = made(), cpu = made();
  showCards(you, `Your random ${ERAS[era - 1]} deck`, (close) => [button("Start the duel", () => { close(); duel(you, cpu); }, "main"),
    button("Deal again", () => { close(); deal(era); }), button("Close", close)]);
}

function start() {
  document.title = "Duel campaign";
  const side = (deck, i) => {
    const mine = settings.deck === i;
    return h("section.choice", { class: `deck-${i} ${mine ? "mine" : ""}` },
      h("div.fan", { "aria-hidden": "true" }, deck.stars.map((c) => cardFace(c))),
      h("h2", {}, deck.name),
      h("p", {}, `${deck.monsters} monsters, ${deck.spells} Spells and ${deck.traps} Traps, led by ${deck.stars[0].name}.`),
      h("p", {}, "Strength: ", h("b", {}, deck.strength)),
      h("div.buttons", {}, h("button.act.main", { type: "button", id: `deck-${i}`, "aria-pressed": String(mine), onclick: () => { if (settings.rival === i) settings.rival = settings.deck; settings.deck = i; remember(); start(); document.getElementById(`deck-${i}`).focus(); } }, mine ? "Your deck" : `Play ${deck.name}`),
        button("See the cards", () => showCards(deck))));
  };
  const rival = h("select", { id: "rival", onchange: (e) => { settings.rival = +e.target.value; remember(); } }, decks.map((d, i) => h("option", { value: i, selected: i === settings.rival }, d.name)));
  root.replaceChildren(h("main.start", {},
    h("div.to-campaign", {}, h("p", {}, `Beat ${data.opponents.length} opponents, open packs and build your own deck.`), button("Play the campaign", openCampaign, "main big")),
    h("h1", {}, "Choose your starter deck"),
    h("div.sides", {}, decks.map(side)),
    h("div.bar", {}, h("label", { for: "rival" }, "The computer plays ", rival), button("Start the duel", () => duel(), "main big"), button("Settings", () => menu({}))),
    h("div.eras", { role: "group", "aria-labelledby": "eras" }, h("p", { id: "eras" }, `Or try any of the ${Object.values(data.cards).filter((c) => !(c.type & 0x4000)).length.toLocaleString("en")} cards: both sides get a random deck from one era.`),
      h("div.buttons", {}, ERAS.map((name, i) => button(name, () => deal(i + 1))))),
    h("footer", {}, "An unofficial fan project. Card names, text and art belong to Konami and its partners. Duel rules by EDOPro's engine. Free software under the ",
      h("a", { href: "https://www.gnu.org/licenses/agpl-3.0.html" }, "AGPL-3.0"), " licence; the source is at ", h("a", { href: "https://github.com/c-crescent/duel-campaign" }, "c-crescent/duel-campaign"), ".")));
}

// A file that replays the duel exactly (see replay.mjs), for reporting a problem. BUILD is the commit, set by build.mjs.
function downloadRecord(record) {
  const url = URL.createObjectURL(new Blob([saveRecord({ build: BUILD, ...record })], { type: "application/json" }));
  h("a", { href: url, download: `duel-${record.seed}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const recordButton = (record) => (record ? button("Save duel record", () => downloadRecord(record)) : null);

function menu({ log, surrender, record }) {
  const box = (key, label, note) => h("label.option", {}, h("input", { type: "checkbox", id: `set-${key}`, checked: settings[key], onchange: (e) => { settings[key] = e.target.checked; remember(); } }), h("span", {}, h("b", {}, label), h("small", {}, note)));
  const d = dialog(surrender ? "Menu" : "Settings",
    box("fast", "Fast duels", "Shorter pauses when cards are played."),
    box("askAlways", "Ask at every chance to respond", "Normally you're only asked when something happens that your cards answer."),
    log?.length ? h("details", {}, h("summary", {}, "Duel log"), h("ol.log", { tabindex: 0 }, log.map((l) => h("li", {}, l)))) : null,
    h("div.buttons", {}, button(surrender ? "Back to the duel" : "Close", () => d.close(), "main"), recordButton(record), surrender ? button("Give up", (e) => {
      if (e.currentTarget.dataset.sure) { d.close(); surrender(); } else { e.currentTarget.dataset.sure = 1; e.currentTarget.textContent = "Give up this duel?"; }
    }) : null));
}

// Plays one duel and says how it ended, in words. `colours` picks the two sides' colours.
async function play(you, cpu, colours = [settings.deck, settings.rival]) {
  root.className = `you-${colours[0]} cpu-${colours[1]}`;
  let r;
  try {
    r = await playDuel({ root, data, settings, openMenu: menu, you, cpu });
  } catch (e) { console.error(e); r = { result: "error", detail: e.message }; }
  root.className = "";
  document.querySelector("dialog[open]")?.close();
  if (r.result === "quit") return r;
  const rival = cpu.name === "CPU" ? "the CPU" : cpu.name, Rival = cpu.name === "CPU" ? "The CPU" : cpu.name;
  const title = { win: "You win", loss: "You lose", draw: "It's a draw", stuck: "No result", blocked: "The duel can't start here", error: "No result" }[r.result];
  const how = r.result === "blocked" ? ["The app or browser showing this page blocks the duel engine. If this is a preview inside another app, download the file and open it in a browser, or ",
      h("a", { href: SITE, target: "_blank", rel: "noopener" }, "play on the website"), "."]
    : r.result === "stuck" ? `The duel engine stopped responding, so nobody wins. Save the duel record to report it.`
    : r.result === "error" ? `Something went wrong in the duel engine, so nobody wins. Save the duel record to report it. ${r.detail ?? ""}`
    : r.stopped ? `The duel had no end in sight, so it was stopped as a draw on turn ${r.turns}.`
    : r.result === "draw" ? `Both sides fell on turn ${r.turns}.`
    : r.reason === 2 ? `${r.result === "win" ? Rival : "You"} ran out of cards to draw on turn ${r.turns}.`
    : `${r.turns} turns. You finished on ${r.lp[0]} life points and ${rival} on ${r.lp[1]}.`;
  return { ...r, title, how, recordButton: recordButton(r.record) };
}

async function duel(you = decks[settings.deck], cpu = decks[settings.rival]) {
  const r = await play(you, { name: "CPU", deck: cpu.deck, skill: CPU_SKILL });
  if (r.result === "quit") return start();
  const star = (r.result === "loss" ? cpu : you).stars[0];
  root.replaceChildren(h("main.result", { class: `deck-${r.result === "loss" ? settings.rival : settings.deck}` }, h("div.fan", { "aria-hidden": "true" }, cardFace(star)),
    h("div", {}, h("h1", {}, r.title), h("p", {}, r.how), h("div.buttons", {}, button(r.result === "blocked" ? "Try again" : "Duel again", () => duel(you, cpu), "main big"), button("Change decks", start), r.recordButton))));
  root.querySelector(".act").focus();
}

const openCampaign = campaign({ data, root, leave: () => start(), showCards: (set) => showCards(decks.find((d) => d.set === set)),
  // The player's side takes the colour of the deck they started with; opponents take the next one along.
  duel: (you, cpu) => play(you, cpu, [0, 1]) });
start();
