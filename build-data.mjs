// Collects everything the game needs into data.json. setup.sh fetches the sources:
// .sources/ holds scripts (CardScripts), cdb (BabelCDB), lf (LFLists), dist (Distribution).
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import initSqlJs from "sql.js";
import { starters, laterStarters, openingStructures, strengths, packs, otherPacks, opponents, reward, productArt, photoCrops, photoOutlines, ownPhotos, oldNumbers, cardPhotos } from "./campaign-data.mjs";
import { structureDecks } from "./structure-decks.mjs";
import { banLists } from "./banlists.mjs";
import { makeCatalog } from "./catalog.mjs";
import { byHand, fitsOf, roleOf } from "./card-roles.mjs";

// Yugipedia files an image under the start of its name's MD5.
function yugipedia(file) {
  const hash = createHash("md5").update(file).digest("hex");
  return `https://img.yugipedia.com/${hash[0]}/${hash.slice(0, 2)}/${encodeURIComponent(file)}`;
}

const SQL = await initSqlJs();
const TOKEN = 0x4000;
const db = new Map();
for (const file of ["cards.cdb", "cards-unofficial.cdb", "goat-entries.cdb"]) {
  const d = new SQL.Database(readFileSync(`.sources/cdb/${file}`));
  const strs = Array.from({ length: 16 }, (_, i) => `t.str${i + 1}`).join(",");
  const st = d.prepare(`select d.id, d.alias, cast(d.setcode as text) setcode, d.type, d.atk, d.def,
    d.level, d.race, d.attribute, t.name, t.desc, ${strs} from datas d join texts t using (id)`);
  while (st.step()) {
    const r = st.getAsObject();
    const s = [];
    r.pre = / \(Pre-Errata\)$/.test(r.name);
    for (let i = 1; i <= 16; i++) { s.push((r[`str${i}`] ?? "").trim()); delete r[`str${i}`]; }
    while (s.length && !s.at(-1)) s.pop();
    db.set(r.id, { ...r, name: r.name.replace(/ \((GOAT|Pre-Errata)\)$/, ""), str: s });
  }
  d.close();
}

// The Goat list is a whitelist: it names the exact card versions used in the format.
const goat = new Map();
for (const [, id] of readFileSync(".sources/lf/GOAT.lflist.conf", "utf8").matchAll(/^(\d+) -?\d+/gm)) {
  const card = db.get(+id);
  if (!card || goat.has(card.name)) continue;
  goat.set(card.name, +id);
}
// Where a card's text or rules changed later, EDOPro often has the earlier version too.
const early = new Map([...db.values()].filter((c) => c.pre && c.alias).map((c) => [c.alias, c.id]));

// card-pool.csv is the checklist of every card in the game. The final reward is not on it.
const [, ...rows] = readFileSync("card-pool.csv", "utf8").split(/\r?\n/).filter(Boolean)
  .map((line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replaceAll('""', '"')));
const pool = rows.map(([passcode, name, era, kind, , prints]) => ({ passcode: +passcode, name, era: +era, kind, prints: prints.split(" ").filter(Boolean) }));
pool.push({ ...reward, prints: [reward.print] });

// Bugs found in EDOPro's scripts, fixed in our copy. The build stops if a script no longer matches, so drop the entry then.
const PATCHES = {
  // Firebird (2005 version): the battle filter is called without the player it compares against.
  "c504700151.lua": ["s.cfilter2(Duel.GetAttacker()) or s.cfilter2(Duel.GetAttackTarget())", "s.cfilter2(Duel.GetAttacker(),tp) or s.cfilter2(Duel.GetAttackTarget(),tp)"],
  // Ring of Magnetism (2005 version): asks the equipped monster about itself before it has one.
  "c504700030.lua": ["not e:GetHandler():GetEquipTarget():IsImmuneToEffect(e)", "not c:IsImmuneToEffect(e)"],
  // Last Turn: its forced attack hangs the engine when a Battle Phase is already under way, so it can't be used then.
  "c28566710.lua": ["return Duel.GetLP(tp)<=1000 and Duel.GetTurnPlayer()~=tp", "return Duel.GetLP(tp)<=1000 and Duel.GetTurnPlayer()~=tp and (Duel.GetCurrentPhase()<PHASE_BATTLE_START or Duel.GetCurrentPhase()>PHASE_BATTLE)"],
  // Double Spell: looking for a Spell to copy asks a Double Spell in the other GY, which asks the first one again,
  // until the engine runs out of stack and crashes. So it can't copy a Double Spell. The same loop runs between
  // Trap of Darkness and Fake Feather, which copy Traps.
  "c24096228.lua": ["local te=c:CheckActivateEffect(false,false,false)", "local te=not c:IsCode(id) and c:CheckActivateEffect(false,false,false)"],
  "c79766336.lua": ["c:IsNormalTrap() and not c:IsCode(id)", "c:IsNormalTrap() and not c:IsCode(id,22628574)"],
  // Fiend's Hand Mirror: it counted itself, still Set, as the new target of a Spell that needs a Set card (De-Spell,
  // Nobleman of Extermination, Bait Doll, Dark World Lightning). Activating it turns it face-up, which left no target
  // and a script error.
  "c58607704.lua": ["if chk==0 then return Duel.IsExistingTarget(s.filter,tp,LOCATION_ONFIELD,LOCATION_ONFIELD,1,e:GetLabelObject(),ev) end",
    `if chk==0 then
		local skip=Group.FromCards(e:GetLabelObject())
		if e:GetHandler():IsFacedown() and re:GetHandler():IsCode(19159413,17449108,7165085,93554166) then skip:AddCard(e:GetHandler()) end
		return Duel.IsExistingTarget(s.filter,tp,LOCATION_ONFIELD,LOCATION_ONFIELD,1,skip,ev)
	end`],
};
const cards = {}, scripts = {};
const add = (id, era) => { if (db.has(id) && !cards[id]) cards[id] = { ...db.get(id), pre: undefined, era }; };
const byName = new Map(), byPasscode = new Map(); // the version of each card that is in the game
for (const c of pool) {
  const id = (c.era === 1 ? goat.get(c.name) : undefined) ?? early.get(c.passcode) ?? c.passcode;
  if (!db.has(id)) throw new Error(`card-pool.csv: no card ${c.passcode} (${c.name}) in the card databases`);
  add(id, c.era);
  byName.set(c.name, id); byName.set(db.get(id).name, id); byPasscode.set(c.passcode, id);
}

// The ban list of each checkpoint: how many copies of a card it allows, where that is under 3.
const lists = Object.entries(banLists).map(([key, { name, source, ...groups }]) => {
  const [era, checkpoint] = key.split("-").map(Number), limits = {};
  const set = (card, n) => {
    const id = byName.get(card);
    if (!id) throw new Error(`${name} list: "${card}" is not in the game`);
    if (limits[id] !== undefined) throw new Error(`${name} list: ${card} is named twice`);
    limits[id] = n;
  };
  for (const [n, group] of ["forbidden", "limited", "semi"].entries())
    for (const card of (groups[group] ?? "").split("|").map((x) => x.trim()).filter(Boolean)) set(card, n);
  return { era, checkpoint, name, source, limits };
});
// A card's own limit is the most any checkpoint allows: how many copies are worth keeping.
for (const c of Object.values(cards)) c.limit = Math.max(...lists.map((l) => l.limits[c.id] ?? 3));

// Set lists and rarities come from yaml-yugi. The result is cached in catalog.json;
// delete that file to rebuild it.
if (!existsSync("catalog.json")) {
  console.log("Downloading set lists (about 110 MB)...");
  const all = await (await fetch("https://dawnbrandbots.github.io/yaml-yugi/cards.json")).json();
  writeFileSync("catalog.json", JSON.stringify(makeCatalog(all, pool, [...starters, ...packs.slice(0, 4).map((p) => p.set)]), null, 1));
}
const { sets, products, images } = JSON.parse(readFileSync("catalog.json", "utf8"));
const setLists = {};
for (const [set, list] of Object.entries(sets)) {
  setLists[set] = Object.entries(list).map(([name, rarity]) => {
    const id = byName.get(name);
    if (!id) throw new Error(`${set}: ${name} is not in card-pool.csv`);
    return { id, rarity };
  });
}
// Every other set, the later boosters included, lists what card-pool.csv's set numbers say.
for (const [set, list] of Object.entries(products))
  setLists[set] ??= Object.entries(list).map(([passcode, rarity]) => ({ id: byPasscode.get(+passcode), rarity }));
const obtainable = new Set(Object.values(setLists).flatMap((l) => l.map((c) => c.id)));
const lost = pool.filter((c) => !obtainable.has(byPasscode.get(c.passcode)));
if (lost.length) throw new Error(`In no set, so never obtainable: ${lost.map((c) => c.name).join(", ")}. Delete catalog.json to rebuild it`);
// The cards that no booster or starter deck of the campaign holds, by era and by how the player gets them.
const inPacks = new Set([...starters, ...packs.map((p) => p.set)].flatMap((set) => setLists[set].map((c) => c.id)));
const extras = Object.fromEntries([1, 2, 3].map((era) => [era, { tournament: [], special: [], promo: [], prize: [] }]));
for (const c of pool) {
  const id = byPasscode.get(c.passcode);
  if (!c.kind || inPacks.has(id)) continue; // the final reward has no kind, and is added below
  extras[c.era][c.kind.startsWith("Tournament") ? "tournament" : c.kind.startsWith("Promos") ? "promo" : c.kind.startsWith("World") ? "prize" : "special"].push(id);
}
// Dark Highlander is a prize of the last era, so its last opponent gives it.
extras[3].prize.push(byPasscode.get(reward.passcode));
for (const { set } of laterStarters)
  if (!(setLists[set]?.length >= 40)) throw new Error(`${set}: ${setLists[set]?.length ?? 0} cards in card-pool.csv, expected at least 40`);
// The structure decks, with every copy. Their cards are all to be had without them, so they add nothing to `extras`.
const structures = structureDecks.map(({ code, title, set, era, after, cards: text }) => {
  const list = text.split("|").map((x) => x.trim()).filter(Boolean).flatMap((entry) => {
    const [, n, name] = entry.match(/^(?:([23]) )?(.+)$/), id = byName.get(name);
    if (!cards[id]) throw new Error(`${set}: "${name}" is not in the game`);
    if (!setLists[set]?.some((c) => c.id === id)) throw new Error(`${set}: catalog.json doesn't list ${name} in it`);
    return Array(+(n ?? 1)).fill(id);
  });
  const extra = setLists[set].filter((c) => !list.includes(c.id)).map((c) => cards[c.id].name);
  if (extra.length) throw new Error(`${set}: the list lacks ${extra.join(", ")}`);
  if (list.length < 40) throw new Error(`${set}: ${list.length} cards, expected at least 40`);
  return { code, title, set, era, after, cards: list };
});
// The special packs hold only what can't be had from any pack or deck the shop sells.
const sold = new Set([...[...starters, ...[...laterStarters, ...packs, ...otherPacks].map((x) => x.set)].flatMap((set) => setLists[set].map((c) => c.id)),
  ...structures.flatMap((d) => d.cards)]);
for (const era of Object.values(extras)) era.special = era.special.filter((id) => !sold.has(id));
const opening = openingStructures.map((code) => {
  const deck = structures.find((d) => d.code === code);
  if (!deck) throw new Error(`openingStructures: no structure deck ${code}`);
  return deck.set;
});
// An opponent's era says which era's cards they hand out.
const broken = [];
const outOpponents = opponents.map((o) => {
  const read = (text = "") => text.split("|").map((s) => s.trim()).filter(Boolean).flatMap((s) => {
    const [, n, name] = s.match(/^(\d) (.+)$/), id = byName.get(name);
    if (!cards[id]) throw new Error(`${o.name}: "${name}" is not in the game`);
    return Array(+n).fill(id);
  });
  if (![1, 2, 3].includes(o.era) || ![1, 2, 3].includes(o.checkpoint)) throw new Error(`${o.name}: era ${o.era}, checkpoint ${o.checkpoint}, expected 1 to 3`);
  const main = read(o.deck), extra = read(o.extra);
  if (o.bestOf !== undefined && o.bestOf !== 3) throw new Error(`${o.name}: bestOf is ${o.bestOf}, expected 3 or nothing`);
  if ((o.match || o.side || o.swap) && !o.bestOf) throw new Error(`${o.name}: only a boss plays a match`);
  if (o.match && (o.side || o.swap)) throw new Error(`${o.name}: the Side Deck belongs in the match`);
  const list = lists.find((l) => l.era === o.era && l.checkpoint === o.checkpoint);
  // Every deck keeps to its checkpoint's ban list, a boss's match deck with its Side Deck too.
  const check = (main, extra, side, size) => {
    const all = [...main, ...extra, ...side];
    for (const id of new Set(all)) {
      const n = all.filter((x) => x === id).length, limit = list.limits[id] ?? 3;
      if (n > limit) broken.push(`${o.name}: ${n} of ${cards[id].name}, the ${list.name} list allows ${limit}`);
    }
    if (main.length < 40 || main.length > size) throw new Error(`${o.name}: ${main.length} cards, expected 40`);
    if (extra.length > 15) throw new Error(`${o.name}: ${extra.length} Extra Deck cards`);
    if (side.length > 15) throw new Error(`${o.name}: ${side.length} Side Deck cards`);
    if (main.some((id) => cards[id].type & 0x2040) || extra.some((id) => !(cards[id].type & 0x2040))) throw new Error(`${o.name}: a card is in the wrong deck`);
  };
  // The deck of a match: the boss's own, unless `match` gives another. A tournament deck of its time may hold up to 60.
  let match;
  if (o.bestOf) {
    const from = o.match ?? o, side = read(from.side), swap = from.swap && { out: read(from.swap.out), in: read(from.swap.in) };
    match = { deck: o.match ? { main: read(from.deck), extra: read(from.extra) } : { main, extra }, side, swap };
    check(match.deck.main, match.deck.extra, side, 60);
    if (swap) {
      const has = (list, taken) => taken.every((id) => taken.filter((x) => x === id).length <= list.filter((x) => x === id).length);
      const extras = (list) => list.filter((id) => cards[id].type & 0x2040).length;
      if (!has([...match.deck.main, ...match.deck.extra], swap.out) || !has(side, swap.in)) throw new Error(`${o.name}: the swap takes cards that aren't there`);
      if (swap.out.length !== swap.in.length || extras(swap.out) !== extras(swap.in)) throw new Error(`${o.name}: the swap isn't one for one`);
    }
  }
  if (!o.bestOf || o.match) check(main, extra, [], 40);
  // The portrait is the art of one card: the one named, or else the strongest monster.
  const strongest = () => [...main, ...extra].filter((id) => cards[id].type & 1).sort((a, b) => cards[b].atk - cards[a].atk)[0];
  const face = o.face ? byName.get(o.face) : strongest();
  if (!cards[face]) throw new Error(`${o.name}: "${o.face}" is not in the game`);
  // Duel Links portraits are linked from Yugipedia, which files an image under the start of its name's MD5.
  let portrait;
  if (o.portrait) {
    portrait = yugipedia(`${o.portrait}-DULI-Portrait.png`);
  }
  return { ...o, line: undefined, extra: undefined, side: undefined, swap: undefined, face, portrait, match, deck: { main, extra } };
});
if (broken.length) throw new Error(`Decks that break their ban list:\n${broken.join("\n")}`);
for (const f of readdirSync(".sources/scripts")) if (f.endsWith(".lua")) scripts[f] = readFileSync(`.sources/scripts/${f}`, "utf8");
// Download the scripts of the cards in the game, and no others. Period versions are preferred over current ones.
const git = (...args) => execFileSync("git", ["-C", ".sources/scripts", ...args], { encoding: "utf8", maxBuffer: 1e8 });
const listed = new Set(git("ls-tree", "-r", "--name-only", "HEAD").split("\n"));
const pathOf = (id) => ["goat", "pre-errata", "unofficial", "official"].map((d) => `${d}/c${id}.lua`).find((p) => listed.has(p));
// An alternate artwork has no script of its own: the engine reads the original's.
const sourceOf = (c) => (pathOf(c.id) ? c.id : c.alias && pathOf(c.alias) ? c.alias : null);
const scriptPaths = Object.values(cards).map(sourceOf).filter(Boolean).map(pathOf);
if (scriptPaths.some((p) => !existsSync(`.sources/scripts/${p}`))) {
  console.log(`Downloading ${scriptPaths.length} card scripts...`);
  execFileSync("git", ["-C", ".sources/scripts", "sparse-checkout", "set", "--no-cone", "--stdin"], { input: ["/*.lua", ...scriptPaths.map((p) => `/${p}`)].join("\n") });
}
const NORMAL = 0x10, FUSION = 0x40, SYNCHRO = 0x2000, unscripted = [];
for (const c of Object.values(cards)) {
  const from = sourceOf(c);
  if (from) scripts[`c${c.id}.lua`] = scripts[`c${from}.lua`] = readFileSync(`.sources/scripts/${pathOf(from)}`, "utf8");
  else if (!(c.type & NORMAL) || c.type & (FUSION | SYNCHRO)) unscripted.push(`${c.name} (${c.id})`);
}
if (unscripted.length) throw new Error(`No script, so these would do nothing: ${unscripted.join(", ")}`);
// Tokens are named in scripts by number, usually the card's own number plus one.
for (const c of Object.values(cards)) {
  const named = [...(scripts[`c${c.id}.lua`] ?? "").matchAll(/\b\d{5,}\b/g)].map((m) => +m[0]);
  for (const base of [c.id, c.alias]) if (base) for (let i = 1; i < 6; i++) named.push(base + i);
  // Type TOKEN without MONSTER marks placeholder entries in the database.
  for (const id of named) if ((db.get(id)?.type & (TOKEN | 1)) === (TOKEN | 1)) add(id, c.era);
}
for (const [file, [from, to]] of Object.entries(PATCHES)) {
  if (!scripts[file]?.includes(from)) throw new Error(`${file} no longer has the text the build patches`);
  scripts[file] = scripts[file].replaceAll(from, to);
}
// An effect that copies another card's effects asks for the script under the original card's number,
// which for a period version is its alias.
for (const c of Object.values(cards)) if (c.alias && scripts[`c${c.id}.lua`]) scripts[`c${c.alias}.lua`] ??= scripts[`c${c.id}.lua`];

for (const c of Object.values(cards)) c.img = cardPhotos[c.name] ? yugipedia(cardPhotos[c.name]) : images[c.name];

// What the CPU uses each card for. See card-roles.mjs.
const constants = Object.fromEntries([...scripts["constant.lua"].matchAll(/^((?:RACE|ATTRIBUTE)_\w+)\s*=\s*(0x[\da-f]+)/gm)].map(([, name, n]) => [name, Number(n)]));
const unknown = [];
for (const c of Object.values(cards)) {
  const script = scripts[`c${c.id}.lua`];
  c.role = roleOf(c, script);
  if (c.role) c.fits = fitsOf(c, script, constants);
  else if (c.type & 6) unknown.push(c.name);
}
if (unknown.length) throw new Error(`The CPU doesn't know what these are for. Add them to card-roles.mjs: ${unknown.join(", ")}`);
const inGame = new Set(Object.values(cards).map((c) => c.name)), gone = Object.values(byHand).flatMap((l) => l.split("|")).filter((n) => !inGame.has(n));
if (gone.length) console.warn(`card-roles.mjs names cards that aren't in the game: ${gone.join(", ")}`);

// Period versions are aliases of the original card, which the engine also looks up.
const refs = {};
for (const c of Object.values(cards)) if (c.alias && !cards[c.alias] && db.has(c.alias)) refs[c.alias] = { ...db.get(c.alias), pre: undefined };

const system = {};
for (const [, id, text] of readFileSync(".sources/dist/config/strings.conf", "utf8").matchAll(/^!system (\d+) (.*)$/gm)) system[id] = text.trim();
const art = {};
// A box's outline becomes the crop that holds it, and a clip path in percentages of that crop. A hole is reached from
// the outline's first point and left the same way, so the line there and back encloses nothing.
function outlined([width, height, ...lines]) {
  const [outline, ...holes] = lines.map((line) => line.split(" ").map((p) => p.split(",").map(Number)));
  const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]);
  const left = Math.min(...xs), top = Math.min(...ys), right = Math.max(...xs), bottom = Math.max(...ys);
  const path = [...outline, outline[0], ...holes.flatMap((hole) => [...hole, hole[0], outline[0]])];
  const percent = (n, of) => `${+(n / of * 100).toFixed(2)}%`;
  return { crop: [width, height, left, top, width - right, height - bottom],
    clip: `polygon(evenodd, ${path.map(([x, y]) => `${percent(x - left, right - left)} ${percent(y - top, bottom - top)}`).join(", ")})` };
}
const photo = (product, key) => ({ src: `https://tcgplayer-cdn.tcgplayer.com/product/${product}_400w.jpg`,
  ...(photoOutlines[key] ? outlined(photoOutlines[key]) : { crop: photoCrops[key] }) });
const ownPhoto = (file) => ({ src: `data:image/${file.endsWith(".webp") ? "webp" : "jpeg"};base64,${readFileSync(file).toString("base64")}` });
for (const [set, key] of [...packs.map((p) => [p.set, p.code]), ...[...starters, ...laterStarters.map((d) => d.set)].map((s) => [s, s])]) {
  if (!productArt[key]) throw new Error(`No product photo for ${set}. Add it to productArt in campaign-data.mjs`);
  art[set] = photo(productArt[key], key);
}
// A pack with no photo at all gets our own design.
for (const { set, code } of otherPacks) {
  if (!setLists[set]) throw new Error(`otherPacks: no set ${set}`);
  if (productArt[code]) art[set] = photo(productArt[code], code);
  if (ownPhotos[code]) art[set] = ownPhoto(ownPhotos[code]);
}
for (const { set, code, product } of structureDecks) {
  if (product) art[set] = photo(product, code);
  if (ownPhotos[code]) art[set] = ownPhoto(ownPhotos[code]);
}
const renumbered = Object.fromEntries(Object.entries(oldNumbers).map(([name, old]) => {
  if (!byName.get(name) || cards[old]) throw new Error(`oldNumbers: ${name} isn't in the game under a new number`);
  return [old, byName.get(name)];
}));
const out = JSON.stringify({ art, renumbered, cards, refs, scripts, system, sets: setLists, starters, laterStarters, openingStructures: opening, strengths, packs, otherPacks, opponents: outOpponents, structures, extras, reward: byPasscode.get(reward.passcode), lists });
writeFileSync("data.json", out);
console.log(`${Object.keys(cards).length} cards, ${Object.keys(scripts).length} scripts, ${(out.length / 1e6).toFixed(2)} MB`);
