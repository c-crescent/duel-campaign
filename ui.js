// Entry point: the main menu, free duels and settings. The duel itself is in duel-ui.js.
import { activeDeck, newSave } from "./campaign.js";
import { NAME, button, cardFace, cardList, cardPreview, confirmDialog, deckFacts, deckName, dialog, dropdown, h, hoverCards, isMonster, logLine } from "./card-ui.js";
import { holdBack } from "./back.js";
import { campaign } from "./campaign-ui.js";
import { playDuel } from "./duel-ui.js";
import { openingToss } from "./toss.js";
import { createMenu } from "./menu-ui.js";
import { playerPortrait, portraitControls } from "./player-portrait.js";
import { createSounds } from "./sound.js";
import { saveRecord } from "./engine.js";

const data = JSON.parse(document.getElementById("data").textContent), root = document.getElementById("app");
const KEY = "ygo-campaign-settings", settings = { sound: true, volume: 100, buttons: true, fast: false, askAlways: false, confirmTargets: true, deck: 0, rival: 1 };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY))); } catch { /* storage may be blocked */ }
if (!(settings.volume >= 0 && settings.volume <= 100)) settings.volume = 100;
const remember = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* play on without it */ } };

const SITE = "https://c-crescent.github.io/duel-campaign/";
// The decks of a free duel: the starter decks, then every boss's deck, with the match deck after it where that differs.
const made = (deck) => {
  const cards = [...deck.main, ...deck.extra].map((id) => data.cards[id]);
  return { deck, cards, facts: deckFacts(data, deck), stars: cards.filter(isMonster).sort((a, b) => b.atk - a.atk || b.def - a.def).slice(0, 3) };
};
const starters = data.starters.map((set) => {
  const name = set.replace("Starter Deck: ", "");
  return { ...made(activeDeck(newSave(data, set))), set, tab: "starters", name, title: `${name} starter deck`, strength: data.strengths[set] };
});
const ERAS = ["Duel Monsters", "GX", "5D's"];
const boss = (o, deck, name) => ({ ...made(deck), tab: "bosses", name, title: `${name}'s deck`, face: data.cards[o.face], portrait: o.portrait, era: ERAS[o.era - 1] });
const bosses = data.opponents.filter((o) => o.bestOf).flatMap((o) => [boss(o, o.deck, o.name),
  ...(JSON.stringify(o.match.deck) === JSON.stringify(o.deck) ? [] : [boss(o, o.match.deck, `${o.name}, match`)])]);
const decks = [...starters, ...bosses];
const sounds = createSounds(settings);
hoverCards(data);
if (!decks[settings.deck]) settings.deck = 0;
if (!decks[settings.rival]) settings.rival = settings.deck ? 0 : 1;

function showCards(deck, title = deck.title, buttons, marks) {
  cardList(data, title, [["Monsters", 1], ["Spells", 2], ["Traps", 4]].map(([label, bit]) => [label, deck.cards.filter((c) => c.type & bit)]), buttons, marks);
}

// What is in a deck the campaign sells: a starter deck, or a structure deck with every copy.
function showSet(set, marks) {
  const starter = starters.find((d) => d.set === set);
  if (starter) return showCards(starter, undefined, undefined, marks);
  const deck = data.structures.find((d) => d.set === set);
  if (deck) return showCards({ cards: deck.cards.map((id) => data.cards[id]) }, `${deck.title} structure deck`, undefined, marks);
  showCards({ cards: data.sets[set].map((c) => data.cards[c.id]) }, set, undefined, marks); // a later starter deck
}

const show = createMenu(root);
// The browser's menu stays only where text is typed, for pasting.
addEventListener("contextmenu", (e) => { if (!e.target.closest?.("textarea, input:is([type=text], [type=search], [type=number])")) e.preventDefault(); });
function home(panel = null) {
  show({ items: [["campaign", "Campaign", () => campaignMenu.enter()], ["free", "Free Duel", () => free()], ["settings", "Settings", () => home(settingsPanel())]], panel,
    about: h("footer", {}, "An unofficial fan project. Card names, text and art belong to Konami and its partners. Duel rules by EDOPro's engine. Free software under the ",
      h("a", { href: "https://www.gnu.org/licenses/agpl-3.0.html" }, "AGPL-3.0"), " licence; the source is at ", h("a", { href: "https://github.com/c-crescent/duel-campaign" }, "c-crescent/duel-campaign"), ".") });
}

// A setting is one row: what it does, and a switch. The whole row can be pressed.
const option = (key, label, note) => h("label.option", {},
  h("span", {}, h("b", { id: `name-${key}` }, label), h("small", { id: `note-${key}` }, note)),
  h("input", { type: "checkbox", role: "switch", id: `set-${key}`, "aria-labelledby": `name-${key}`, "aria-describedby": `note-${key}`, checked: settings[key], disabled: key === "buttons" && !settings.sound,
    onchange: (e) => { settings[key] = e.target.checked; remember(); if (key === "sound") for (const k of ["volume", "buttons"]) document.getElementById(`set-${k}`)?.toggleAttribute("disabled", !settings.sound); } }));
// The volume is heard when the slider is let go.
const volume = () => {
  const text = () => `${settings.volume}%`, shown = h("output", { "aria-hidden": "true" }, text());
  return h("label.option", {}, h("b", { id: "name-volume" }, "Volume"), h("span.level", {},
    h("input", { type: "range", id: "set-volume", min: 0, max: 100, step: 5, value: settings.volume, "aria-labelledby": "name-volume", "aria-valuetext": text(), disabled: !settings.sound,
      oninput: (e) => { settings.volume = e.target.valueAsNumber; shown.value = text(); e.target.setAttribute("aria-valuetext", text()); remember(); },
      onchange: () => sounds.play("set") }), shown));
};
const group = (title, ...rows) => h("section", {}, h("h2", {}, title), ...rows);
const soundOptions = () => [option("sound", "Sound effects", "Buttons, cards and duel results. Most come from the internet."), volume()];
const buttonSounds = () => option("buttons", "Button sounds", "When off, only cards and duels are heard.");
const speedOption = () => option("fast", "Fast duels", "Shorter pauses when cards are played.");
const choiceOptions = () => [option("askAlways", "Ask at every chance to respond", "When off, you're asked only when your cards answer what happened."),
  option("confirmTargets", "Confirm chosen cards", "When off, a choice is taken as soon as you make it.")];
const settingsPanel = () => ({ key: "settings", title: "Settings", close: () => home(),
  body: h("div.list.settings", { "data-list": "settings" },
    h("div", {}, group("Sound and speed", ...soundOptions(), buttonSounds(), speedOption()), group("Choices in a duel", ...choiceOptions())),
    h("div", {}, group("Your portrait", ...portraitControls(() => home(settingsPanel()))), group("Campaign save", ...campaignMenu.saveControls(() => home(settingsPanel()))), group("Debug", ...campaignMenu.debugControls(() => home(settingsPanel()))))) });

// Free duel: you and the computer each play a starter deck or a boss deck.
const TABS = { starters: ["Starter Decks", "Choose your starter deck"], bosses: ["Boss Decks", "Choose a boss deck"] };
function free(tab = null) {
  show({ mode: "Free Duel", back: () => home(), panel: tab && deckPanel(tab),
    items: Object.entries(TABS).map(([key, [label]]) => [key, label, () => free(key)]) });
}
function deckPanel(tab) {
  const row = (deck) => {
    const i = decks.indexOf(deck), mine = settings.deck === i;
    return h("li", {}, h("section.choice", { class: mine ? "mine" : "" },
      h("div.thumb", { "aria-hidden": "true" }, cardFace(deck.stars[0])),
      h("div.words", {}, deckName(deck.name, () => showCards(deck)),
        h("p", {}, deck.facts),
        deck.strength ? h("p", {}, "Strength: ", h("b", {}, deck.strength)) : h("p", {}, `${deck.era} boss`)),
      h("button.act.main.choose", { type: "button", id: `deck-${i}`, "aria-pressed": String(mine), "aria-label": mine ? undefined : `Choose ${deck.name}`, onclick: () => { if (settings.rival === i) settings.rival = settings.deck; settings.deck = i; remember(); free(tab); document.getElementById(`deck-${i}`).focus(); } }, mine ? "Your deck" : "Choose")));
  };
  const rival = dropdown({ id: "rival", label: "The computer plays", value: settings.rival, options: decks.map((d, i) => [i, d.name]), onpick: (i) => { settings.rival = +i; remember(); } });
  return { key: tab, title: TABS[tab][1], close: () => free(), body: [
    h("ul.list.rows", { "data-list": tab }, decks.filter((d) => d.tab === tab).map(row)),
    h("div.bar", {}, h("div.rival", {}, h("b", { "aria-hidden": "true" }, "The computer plays"), rival), button("Start the duel", () => duel(), "main big"))] };
}
// A file that replays the duel exactly (see replay.mjs), for reporting a problem. BUILD is the commit, set by build.mjs.
function downloadRecord(record) {
  const url = URL.createObjectURL(new Blob([saveRecord({ build: BUILD, ...record })], { type: "application/json" }));
  h("a", { href: url, download: `duel-${record.seed}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
const recordButton = (record) => (record ? button("Save duel record", () => downloadRecord(record)) : null);

function menu({ log, surrender, match, record }) {
  const preview = cardPreview(data), read = (card, from) => preview.show(card, from);
  const d = dialog(surrender ? "Menu" : "Settings",
    // The settings and the log scroll, so the buttons under them are always on screen.
    h("div.menu-body", {}, h("div.options", {}, ...soundOptions(), speedOption(), ...choiceOptions()),
      log?.length ? h("details", {}, h("summary", {}, "Duel log"), h("ol.log", { tabindex: 0 }, log.map((l) => logLine(data, l, { read })))) : null),
    h("div.buttons", {}, button(surrender ? "Back to the duel" : "Close", () => d.close(), "main"), recordButton(record), surrender ? button("Give up", () =>
      confirmDialog({ title: match ? "Give up this match?" : "Give up this duel?", text: match ? "The match ends here, with no result, and its score is lost." : "It ends here, with no result.", yes: "Give up", no: "Keep duelling", cls: "danger", act: () => { d.close(); surrender(); } })) : null));
  d.classList.add("duel-menu");
  preview.attach(d);
}

// Plays one duel and says how it ended, in words.
async function play(you, cpu, { first, match } = {}) {
  let r;
  // Chance decides who goes first unless the last game of a match did.
  if (first === undefined) {
    first = await openingToss({ root, rival: cpu.name === "CPU" ? "The CPU" : cpu.name, settings, sounds });
    if (first === null) return { result: "quit" };
  }
  try {
    r = await playDuel({ root, data, settings, openMenu: menu, you: { ...you, portrait: playerPortrait() }, cpu, first, match });
  } catch (e) { console.error(e); r = { result: "error", detail: e.message }; }
  document.querySelector("dialog[open]")?.close();
  if (r.result === "quit") return r;
  sounds.play({ win: "victory", loss: "defeat", draw: "tie" }[r.result]);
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
  const r = await play(you, { name: "CPU", deck: cpu.deck, stars: cpu.stars, face: cpu.face, portrait: cpu.portrait });
  const again = () => free(you.tab);
  if (r.result === "quit") return again();
  const star = (r.result === "loss" ? cpu : you).stars[0];
  document.title = NAME;
  const change = button("Change decks", again);
  change.dataset.back = "";
  root.replaceChildren(h("main.result", {}, h("div.outcome", {}, h("div.thumb", { "aria-hidden": "true" }, cardFace(star)),
      h("div", {}, h("h1", {}, r.title), h("p", {}, r.how), h("div.buttons", {}, button(r.result === "blocked" ? "Try again" : "Duel again", () => duel(you, cpu), "main big"), change, r.recordButton)))));
  root.querySelector(".act").focus();
}

const campaignMenu = campaign({ data, root, show, leave: () => home(), showCards: showSet, duel: play,
  sound: (name) => sounds.play(name) });
// Every press is heard. `data-sound` names another sound for it, or none where what the press does has its own.
addEventListener("click", (e) => { const b = e.target.closest?.("button, summary"); if (b) sounds.play(b.dataset.sound ?? "button"); });
addEventListener("change", (e) => { if (e.target.matches?.("input[type=checkbox]")) sounds.play("button"); }); // once the setting has changed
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
