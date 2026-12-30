// Entry point: the main menu, free duels and settings. The duel itself is in duel-ui.js.
import { activeDeck, newSave, randomDeck } from "./campaign.js";
import { NAME, button, cardFace, cardPreview, confirmDialog, deckFacts, deckName, dialog, dropdown, h, isMonster } from "./card-ui.js";
import { holdBack } from "./back.js";
import { campaign } from "./campaign-ui.js";
import { playDuel } from "./duel-ui.js";
import { createMenu } from "./menu-ui.js";
import { createSounds } from "./sound.js";
import { saveRecord } from "./engine.js";

const data = JSON.parse(document.getElementById("data").textContent), root = document.getElementById("app");
const KEY = "ygo-campaign-settings", settings = { sound: true, fast: false, askAlways: false, confirmTargets: true, deck: 0, rival: 1 };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY))); } catch { /* storage may be blocked */ }
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* play on without it */ } };

const SITE = "https://c-crescent.github.io/duel-campaign/";
const decks = data.starters.map((set) => {
  const deck = activeDeck(newSave(data, set)), cards = [...deck.main, ...deck.extra].map((id) => data.cards[id]);
  return { set, name: set.replace("Starter Deck: ", ""), deck, cards, facts: deckFacts(data, deck), strength: data.strengths[set],
    stars: cards.filter(isMonster).sort((a, b) => b.atk - a.atk || b.def - a.def).slice(0, 3) };
});
const sounds = createSounds(settings);
if (!decks[settings.deck]) settings.deck = 0;
if (!decks[settings.rival]) settings.rival = settings.deck ? 0 : 1;

function showCards(deck, title = `${deck.name} starter deck`, buttons = (close) => [button("Close", close, "main")]) {
  const preview = cardPreview(data);
  const group = (label, bit) => [h("h3", {}, label), h("ul.cards", {}, deck.cards.filter((c) => c.type & bit).sort((a, b) => b.atk - a.atk || a.name.localeCompare(b.name)).map((c) =>
    h("li", {}, preview.card(c))))];
  const d = dialog(title, h("div.scroll", { onscroll: preview.unhover }, ...group("Monsters", 1), ...group("Spells", 2), ...group("Traps", 4)), h("div.buttons", {}, buttons(() => d.close())));
  d.classList.add("wide");
  d.append(preview.hover, preview.panel);
  // Escape puts the card away first, and only then the list.
  d.addEventListener("cancel", (e) => { if (!preview.panel.hidden) { e.preventDefault(); preview.close(); } });
}

// A way to try any card without the campaign: both sides get a random deck of one era.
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

const show = createMenu(root);
// The browser's menu stays only where text is typed, for pasting.
addEventListener("contextmenu", (e) => { if (!e.target.closest?.("textarea, input:is([type=text], [type=search], [type=number])")) e.preventDefault(); });
function home(panel = null) {
  show({ items: [["campaign", "Campaign", () => campaignMenu.enter()], ["free", "Free Duel", () => free()], ["settings", "Settings", () => home(settingsPanel())]], panel,
    about: h("footer", {}, "An unofficial fan project. Card names, text and art belong to Konami and its partners. Duel rules by EDOPro's engine. Free software under the ",
      h("a", { href: "https://www.gnu.org/licenses/agpl-3.0.html" }, "AGPL-3.0"), " licence; the source is at ", h("a", { href: "https://github.com/c-crescent/duel-campaign" }, "c-crescent/duel-campaign"), ".") });
}

const option = (key, label, note) => h("label.option", {}, h("input", { type: "checkbox", id: `set-${key}`, checked: settings[key], onchange: (e) => { settings[key] = e.target.checked; remember(); } }), h("span", {}, h("b", {}, label), h("small", {}, note)));
const duelOptions = () => [option("sound", "Sound effects", "Sounds for cards, attacks and life points. They come from the internet."),
  option("fast", "Fast duels", "Shorter pauses when cards are played."),
  option("askAlways", "Ask at every chance to respond", "Normally you're only asked when something happens that your cards answer."),
  option("confirmTargets", "Confirm chosen cards", "Turn off to have a target taken as soon as you pick it.")];
const settingsPanel = () => ({ key: "settings", title: "Settings", close: () => home(),
  body: h("div.list.settings", { "data-list": "settings" }, h("div", {}, h("h2", {}, "Duels"), ...duelOptions()),
    h("div", {}, h("h2", {}, "Campaign save"), ...campaignMenu.saveControls(() => home(settingsPanel())))) });

// Free duel: the starter decks, or two random decks from one era.
function free(tab = null) {
  const panel = tab === "starters" ? starterPanel() : tab === "random" ? randomPanel() : null;
  show({ mode: "Free Duel", back: () => home(), panel,
    items: [["starters", "Starter Decks", () => free("starters")], ["random", "Random Decks", () => free("random")]] });
}
function starterPanel() {
  const row = (deck, i) => {
    const mine = settings.deck === i;
    return h("li", {}, h("section.choice", { class: mine ? "mine" : "" },
      h("div.thumb", { "aria-hidden": "true" }, cardFace(deck.stars[0])),
      h("div.words", {}, deckName(deck.name, () => showCards(deck)),
        h("p", {}, deck.facts),
        h("p", {}, "Strength: ", h("b", {}, deck.strength))),
      h("button.act.main.choose", { type: "button", id: `deck-${i}`, "aria-pressed": String(mine), "aria-label": mine ? undefined : `Choose ${deck.name}`, onclick: () => { if (settings.rival === i) settings.rival = settings.deck; settings.deck = i; remember(); free("starters"); document.getElementById(`deck-${i}`).focus(); } }, mine ? "Your deck" : "Choose")));
  };
  const rival = dropdown({ id: "rival", label: "The computer plays", value: settings.rival, options: decks.map((d, i) => [i, d.name]), onpick: (i) => { settings.rival = +i; remember(); } });
  return { key: "starters", title: "Choose your starter deck", close: () => free(), body: [
    h("ul.list.rows", { "data-list": "starters" }, decks.map(row)),
    h("div.bar", {}, h("div.rival", {}, h("b", { "aria-hidden": "true" }, "The computer plays"), rival), button("Start the duel", () => duel(), "main big"))] };
}
function randomPanel() {
  return { key: "random", title: "Random decks", close: () => free(), body: [
    h("p.lead", {}, `Try any of the ${Object.values(data.cards).filter((c) => !(c.type & 0x4000)).length.toLocaleString("en")} cards: both sides get a random deck from one era.`),
    h("ul.list.rows.eras", { "data-list": "random" }, ERAS.map((name, i) => h("li", {}, button(name, () => deal(i + 1), "big"))))] };
}

// A file that replays the duel exactly (see replay.mjs), for reporting a problem. BUILD is the commit, set by build.mjs.
function downloadRecord(record) {
  const url = URL.createObjectURL(new Blob([saveRecord({ build: BUILD, ...record })], { type: "application/json" }));
  h("a", { href: url, download: `duel-${record.seed}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const recordButton = (record) => (record ? button("Save duel record", () => downloadRecord(record)) : null);

function menu({ log, surrender, match, record }) {
  const d = dialog(surrender ? "Menu" : "Settings", ...duelOptions(),
    log?.length ? h("details", {}, h("summary", {}, "Duel log"), h("ol.log", { tabindex: 0 }, log.map((l) => h("li", {}, l)))) : null,
    h("div.buttons", {}, button(surrender ? "Back to the duel" : "Close", () => d.close(), "main"), recordButton(record), surrender ? button("Give up", () =>
      confirmDialog({ title: match ? "Give up this match?" : "Give up this duel?", text: match ? "The match ends here, with no result, and its score is lost." : "It ends here, with no result.", yes: "Give up", no: "Keep duelling", cls: "danger", act: () => { d.close(); surrender(); } })) : null));
}

// Plays one duel and says how it ended, in words.
async function play(you, cpu, { first, match } = {}) {
  let r;
  try {
    r = await playDuel({ root, data, settings, openMenu: menu, you, cpu, first, match });
  } catch (e) { console.error(e); r = { result: "error", detail: e.message }; }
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
  const r = await play(you, { name: "CPU", deck: cpu.deck });
  const again = () => (decks.includes(you) ? free("starters") : free("random"));
  if (r.result === "quit") return again();
  const star = (r.result === "loss" ? cpu : you).stars[0];
  document.title = NAME;
  const change = button("Change decks", again);
  change.dataset.back = "";
  root.replaceChildren(h("main.result", {}, h("div.outcome", {}, h("div.thumb", { "aria-hidden": "true" }, cardFace(star)),
      h("div", {}, h("h1", {}, r.title), h("p", {}, r.how), h("div.buttons", {}, button(r.result === "blocked" ? "Try again" : "Duel again", () => duel(you, cpu), "main big"), change, r.recordButton)))));
  root.querySelector(".act").focus();
}

const campaignMenu = campaign({ data, root, show, leave: () => home(), showCards: (set) => showCards(decks.find((d) => d.set === set)), duel: play,
  packSound: () => sounds.play("shuffle") });
// Back closes what is on top: a dialog, then a duel's menu, a result or a panel. On the main menu it leaves.
holdBack(() => {
  const top = [...document.querySelectorAll("dialog[open]")].at(-1), out = root.querySelector("[data-back]");
  if (top) top.close();
  else if (root.querySelector("main.duel")) root.querySelector("#menu").click();
  else if (out) out.click();
  else return show.back();
  return true;
});
home();
