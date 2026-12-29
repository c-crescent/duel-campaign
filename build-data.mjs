// Collects everything the game needs into data.json. setup.sh fetches the sources:
// .sources/ holds scripts (CardScripts), cdb (BabelCDB), lf (LFLists), dist (Distribution).
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import initSqlJs from "sql.js";
import { starters, strengths, packs, opponents } from "./campaign-data.mjs";
import { byHand, fitsOf, roleOf } from "./card-roles.mjs";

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
    for (let i = 1; i <= 16; i++) { s.push((r[`str${i}`] ?? "").trim()); delete r[`str${i}`]; }
    while (s.length && !s.at(-1)) s.pop();
    db.set(r.id, { ...r, name: r.name.replace(/ \((GOAT|Pre-Errata)\)$/, ""), str: s });
  }
  d.close();
}

// The Goat list is a whitelist: it names the exact card versions used in the format.
// Campaign rule: cards forbidden in Goat are allowed at one copy, since the first sets and
// starter decks are full of them.
const limits = new Map(), byName = new Map();
for (const [, id, n] of readFileSync(".sources/lf/GOAT.lflist.conf", "utf8").matchAll(/^(\d+) (-?\d+)/gm)) {
  const card = db.get(+id);
  if (!card || byName.has(card.name)) continue;
  byName.set(card.name, +id);
  limits.set(+id, Math.max(1, +n));
}
const cards = {}, scripts = {};
const add = (id) => { if (db.has(id) && !cards[id]) cards[id] = { ...db.get(id), limit: limits.get(id) ?? 3 }; };

// Set lists, rarities and image links come from yaml-yugi and YGOResources. The result is
// cached in catalog.json; delete that file to rebuild it.
if (!existsSync("catalog.json")) {
  const get = async (url) => (await fetch(url)).json();
  console.log("Downloading set lists (about 110 MB)...");
  const all = await get("https://dawnbrandbots.github.io/yaml-yugi/cards.json");
  const { cards: art } = await get("https://artworks.ygoresources.com/manifest.json");
  const sets = Object.fromEntries([...starters, ...packs.map((p) => p.set)].map((s) => [s, {}])), images = {};
  for (const c of all) for (const p of c.sets?.en ?? []) {
    if (!sets[p.set_name]) continue;
    const name = c.name.en, first = Object.values(art[c.konami_id] ?? {})[0], path = first?.bestTCG ?? first?.bestArt;
    sets[p.set_name][name] ??= p.rarities?.[0] ?? "Common";
    if (path) images[name] = new URL(path, "https://artworks.ygoresources.com/").href;
  }
  writeFileSync("catalog.json", JSON.stringify({ sets, images }, null, 1));
}
const { sets, images } = JSON.parse(readFileSync("catalog.json", "utf8"));
const setLists = {};
for (const [set, list] of Object.entries(sets)) {
  setLists[set] = Object.entries(list).map(([name, rarity]) => {
    const id = byName.get(name);
    if (!id) throw new Error(`${set}: no 2005 version of ${name}`);
    add(id);
    return { id, rarity };
  });
}
const outOpponents = opponents.map((o) => {
  const main = o.deck.split("|").map((s) => s.trim()).filter(Boolean).flatMap((s) => {
    const [, n, name] = s.match(/^(\d) (.+)$/), id = byName.get(name);
    if (!cards[id]) throw new Error(`${o.name}: "${name}" is not in the campaign's sets`);
    if (+n > cards[id].limit) throw new Error(`${o.name}: ${n} copies of ${name}, limit is ${cards[id].limit}`);
    return Array(+n).fill(id);
  });
  if (main.length !== 40) throw new Error(`${o.name}: ${main.length} cards, expected 40`);
  return { ...o, deck: { main, extra: [] } };
});
// Tokens sit directly after the card that makes them.
for (const c of Object.values(cards)) for (const base of [c.id, c.alias]) for (let i = 1; i < 6; i++)
  if (db.get(base + i)?.type & TOKEN) add(base + i);

for (const f of readdirSync(".sources/scripts")) if (f.endsWith(".lua")) scripts[f] = readFileSync(`.sources/scripts/${f}`, "utf8");
// Download the scripts of the cards in the game, and no others. Period versions are preferred over current ones.
const git = (...args) => execFileSync("git", ["-C", ".sources/scripts", ...args], { encoding: "utf8", maxBuffer: 1e8 });
const listed = new Set(git("ls-tree", "-r", "--name-only", "HEAD").split("\n")), scriptPath = {};
for (const id of Object.keys(cards)) scriptPath[id] = ["goat", "pre-errata", "unofficial", "official"].map((d) => `${d}/c${id}.lua`).find((p) => listed.has(p));
const wanted = Object.values(scriptPath).filter((p) => p && !existsSync(`.sources/scripts/${p}`));
if (wanted.length) git("sparse-checkout", "set", "--no-cone", "/*.lua", ...Object.values(scriptPath).filter(Boolean).map((p) => `/${p}`));
for (const id of Object.keys(cards)) {
  const p = scriptPath[id] && `.sources/scripts/${scriptPath[id]}`;
  if (p) scripts[`c${id}.lua`] = readFileSync(p, "utf8");
  else if (cards[id].type !== 17 && !(cards[id].type & TOKEN)) console.warn(`no script: ${cards[id].name} (${id})`);
}

for (const c of Object.values(cards)) c.img = images[c.name];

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
for (const c of Object.values(cards)) if (c.alias && !cards[c.alias] && db.has(c.alias)) refs[c.alias] = db.get(c.alias);

const system = {};
for (const [, id, text] of readFileSync(".sources/dist/config/strings.conf", "utf8").matchAll(/^!system (\d+) (.*)$/gm)) system[id] = text.trim();
const out = JSON.stringify({ cards, refs, scripts, system, sets: setLists, starters, strengths, packs, opponents: outOpponents });
writeFileSync("data.json", out);
console.log(`${Object.keys(cards).length} cards, ${Object.keys(scripts).length} scripts, ${(out.length / 1e6).toFixed(2)} MB`);
