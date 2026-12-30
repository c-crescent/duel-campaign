// Plays one duel for coverage.mjs and reports which card functions ran.
import { readFileSync } from "node:fs";
import { isMainThread, parentPort } from "node:worker_threads";
import { OcgResponseType as R, SelectBattleCMDAction as Battle, SelectIdleCMDAction as Idle } from "ocgcore-wasm";
import { Loc, M, Pos, createDuel, declarable, describe, rng, shuffle } from "./engine.js";
import { makeBot, bits, findSum } from "./bot.js";

const TOKEN = 0x4000, NORMAL = 0x10, EXTRA = 0x2040, MONSTER = 1;
// Cards with effects: Spells, Traps and Effect Monsters. A Fusion Monster's list of materials is not an effect.
export const allCards = (data) => Object.values(data.cards).filter((c) => !(c.type & TOKEN) && data.scripts[`c${c.id}.lua`] && (c.type & 6 || c.type & 0x20)).map((c) => c.id);
// "ran": something the card does was carried out. "checked": the game only asked whether it could. "never": not even that.
export function rank(data, saved, id) {
  const has = saved.has[id] ?? [], ran = saved.ran[id] ?? [];
  if (saved.chained[id] && !has.some((s) => s === "op!")) return "ran";
  // "!" marks an effect that is activated or triggered. Such a card ran when one of those was carried out.
  if (has.includes("op!")) return ran.includes("op!") ? "ran" : ran.length || saved.chained[id] ? "checked" : "never";
  if (has.some((s) => s === "op" || s === "val" || s === "tg")) return ran.some((s) => s === "op" || s === "val" || s === "tg") ? "ran" : ran.length ? "checked" : "never";
  return ran.includes("field") ? "ran" : "never";
}

const PROBE = `
-- An effect's card and type are noted as they are set, because a deleted effect can't be asked later.
local seen, owner, kind = {}, setmetatable({}, {__mode="k"}), setmetatable({}, {__mode="k"})
local function note(what, e, slot)
  local code = owner[e]
  if not code then return end
  local action = ((kind[e] or 0) & (EFFECT_TYPE_ACTIVATE|EFFECT_TYPE_IGNITION|EFFECT_TYPE_TRIGGER_O|EFFECT_TYPE_TRIGGER_F|EFFECT_TYPE_QUICK_O|EFFECT_TYPE_QUICK_F|EFFECT_TYPE_FLIP)) ~= 0
  local line = what .. " " .. code .. " " .. slot .. (action and "!" or "")
  if not seen[line] then seen[line] = true Debug.Message(line) end
end
local setType, clone = Effect.SetType, Effect.Clone
Effect.SetType = function(e, t) kind[e] = t return setType(e, t) end
Effect.Clone = function(e) local c = clone(e) owner[c], kind[c] = owner[e], kind[e] return c end
for slot, name in pairs({con="SetCondition", cost="SetCost", tg="SetTarget", op="SetOperation", val="SetValue"}) do
  local set = Effect[name]
  Effect[name] = function(e, f, ...)
    if type(f) ~= "function" then return set(e, f, ...) end
    local c = e:GetOwner()
    if c then owner[e] = c:GetOriginalCode() end
    local r = set(e, function(...) note("RAN", e, slot) return f(...) end, ...)
    note("HAS", e, slot)
    return r
  end
end
`;

const data = isMainThread ? null : JSON.parse(readFileSync("data.json", "utf8"));
if (data && !process.env.NO_PROBE) data.scripts["utility.lua"] += PROBE;

let pool;
function prepare() {
  const list = Object.values(data.cards).filter((c) => !(c.type & TOKEN));
  const text = new Map(list.map((c) => [c.id, data.scripts[`c${c.id}.lua`] ?? ""]));
  const sets = new Map(list.map((c) => [c.id, toSets(c.setcode)]));
  const constants = Object.fromEntries([...`${data.scripts["constant.lua"]}\n${data.scripts["archetype_setcode_constants.lua"] ?? ""}`.matchAll(/^((?:RACE|ATTRIBUTE|SET)_\w+)\s*=\s*(0x[\da-fA-F]+|\d+)/gm)].map(([, name, n]) => [name, Number(n)]));
  const byCode = new Map(list.flatMap((c) => [[c.id, c.id], ...(c.alias ? [[c.alias, c.id]] : [])]));
  const namedBy = new Map(); // cards whose scripts name this one
  for (const c of list) for (const [n] of text.get(c.id).matchAll(/\b\d{5,9}\b/g)) {
    const id = byCode.get(+n);
    if (id && id !== c.id) (namedBy.get(id) ?? namedBy.set(id, new Set()).get(id)).add(c.id);
  }
  return { list, text, sets, constants, byCode, namedBy };
}
function toSets(setcode) { const n = BigInt.asUintN(64, BigInt(setcode)); return [0n, 16n, 32n, 48n].map((s) => Number((n >> s) & 0xffffn)).filter(Boolean); }

// Kinds of play that need partners. A card whose text speaks of one gets cards that take part in it.
const PLAYS = ["Ritual", "Union", "Gemini", "A-Counter", "Spell Counter", "Fog Counter", "Bushido Counter", "Fusion", "Synchro", "Assault Mode"];
// Cards that could give this one something to work with.
function related(card) {
  const { list, text, sets, constants, byCode, namedBy } = pool, script = text.get(card.id);
  const out = new Set(namedBy.get(card.id) ?? []);
  for (const [n] of script.matchAll(/\b\d{5,9}\b/g)) if (byCode.has(+n) && byCode.get(+n) !== card.id) out.add(byCode.get(+n));
  for (const id of [...out]) for (const [n] of (text.get(id) ?? "").matchAll(/\b\d{5,9}\b/g)) if (byCode.has(+n)) out.add(byCode.get(+n));
  const wanted = [...script.matchAll(/\bSET_\w+/g)].map(([name]) => constants[name]).filter(Boolean);
  for (const [, n] of script.matchAll(/IsSetCard\((0x[\da-fA-F]+)/g)) wanted.push(Number(n));
  // Names in quotes in the card's text: a particular card, or a family of them.
  const quoted = [...card.desc.matchAll(/"([^"]+)"/g)].map(([, q]) => q).filter((q) => q !== card.name);
  for (const q of quoted) for (const c of list) if (c.name === q) out.add(c.id);
  const family = list.filter((c) => quoted.some((q) => c.name !== q && c.name.includes(q))).map((c) => c.id);
  const mask = (prefix) => [...script.matchAll(new RegExp(`\\b${prefix}_\\w+`, "g"))].reduce((a, [name]) => a | (constants[name] ?? 0), 0);
  const race = mask("RACE"), attribute = mask("ATTRIBUTE");
  const themed = list.filter((c) => sets.get(c.id).some((s) => wanted.some((w) => (s & 0xfff) === (w & 0xfff))) || [...sets.get(card.id)].some((s) => sets.get(c.id).includes(s)));
  const kin = list.filter((c) => c.type & MONSTER && (Number(c.race) & race || c.attribute & attribute) && c.era <= card.era);
  const plays = PLAYS.filter((p) => card.desc.includes(p));
  const partners = plays.flatMap((p) => list.filter((c) => c.era <= Math.max(card.era, 1) && (c.desc.includes(p) || p === "Ritual" && c.type & 0x80 || p === "Gemini" && c.type & 0x800)).map((c) => c.id));
  return { partners, named: [...out].filter((id) => id !== card.id), themed: [...new Set([...themed.map((c) => c.id), ...family])].filter((id) => id !== card.id), kin: kin.map((c) => c.id) };
}

// Cards that move things around, so that triggers have something to trigger on.
const HELPERS = ["Dark Hole", "Mystical Space Typhoon", "Monster Reborn", "Pot of Greed", "Polymerization", "Raigeki", "Heavy Storm", "Smashing Ground",
  "Giant Trunade", "Card Destruction", "Change of Heart", "Snatch Steal", "Book of Moon", "Compulsory Evacuation Device", "Sakuretsu Armor", "Premature Burial",
  "Call of the Haunted", "Swords of Revealing Light", "Enemy Controller", "Creature Swap", "Graceful Charity", "Painful Choice", "Foolish Burial", "Metamorphosis",
  "Magic Jammer", "Seven Tools of the Bandit", "Ring of Destruction", "Torrential Tribute", "Bottomless Trap Hole", "Limiter Removal", "Tribute to The Doomed",
  "Dimension Fusion", "Soul Release", "Ookazi", "Upstart Goblin", "The Warrior Returning Alive", "Magician of Faith", "Sangan", "Giant Germ", "Mystic Tomato"];

function makeDecks(card, rand, rel) {
  const { list } = pool, pick = (from, n) => shuffle(from, rand).slice(0, n);
  const usable = list.filter((c) => c.era <= Math.max(card.era, 1)), id = (c) => c.id;
  const mains = usable.filter((c) => !(c.type & EXTRA)), extras = usable.filter((c) => c.type & EXTRA).map(id);
  const vanilla = mains.filter((c) => c.type & NORMAL && c.type & MONSTER).map(id), small = mains.filter((c) => c.type & MONSTER && (c.level & 0xff) <= 4).map(id);
  const helpers = mains.filter((c) => HELPERS.includes(c.name)).map(id);
  const tuners = mains.filter((c) => c.type & 0x1000).map(id);
  const isExtra = (i) => data.cards[i].type & EXTRA;
  const friends = [...pick(rel.named, 8), ...pick(rel.themed, 8), ...pick(rel.kin, 8), ...pick(rel.partners, 10)];
  const own = [...(card.type & EXTRA ? [] : [card.id, card.id, card.id]), ...friends.filter((i) => !isExtra(i)).flatMap((i) => (rel.named.includes(i) ? [i, i] : [i])),
    ...pick(helpers, 8), ...pick(vanilla, 4), ...(card.era > 1 ? pick(tuners, 3) : [])];
  while (own.length < 40) own.push(...pick(small, 1));
  const ownExtra = [...(card.type & EXTRA ? [card.id, card.id, card.id] : []), ...pick(friends.filter(isExtra), 6), ...pick(extras, 6)].slice(0, 15);
  const theirs = [...pick(helpers, 10), ...pick(vanilla, 6), ...pick(friends.filter((i) => !isExtra(i)), 6)];
  while (theirs.length < 40) theirs.push(...pick(rand() < 0.7 ? small : mains.map(id), 1));
  return [{ main: own.slice(0, 40), extra: ownExtra }, { main: theirs, extra: pick(extras, 8) }];
}

// Cards already on the table, in the Graveyard and banished, with this card somewhere among them.
function makeSetup(card, decks, rand, rel) {
  const roll = (n) => Math.floor(rand() * n), setup = [], used = [new Set(), new Set()];
  const put = (team, code, location, sequence, position = Pos.FACEDOWN_DEFENSE) => setup.push({ team, code, location, sequence, position });
  const monsters = (team) => decks[team].main.filter((i) => data.cards[i].type & MONSTER), others = (team) => decks[team].main.filter((i) => !(data.cards[i].type & MONSTER));
  const any = (list) => list[roll(list.length)];
  const isMonster = card.type & MONSTER, side = rand() < 0.85 ? 0 : 1;
  const where = roll(7); // 0 hand only (drawn), 1 face-up, 2 face-down, 3 Graveyard, 4 banished, 5 and 6 deck only
  if (where === 1 || where === 2) {
    const zone = isMonster ? Loc.MZONE : Loc.SZONE, seq = !isMonster && card.type & 0x80000 ? 5 : 2;
    put(side, card.id, zone, seq, where === 2 ? Pos.FACEDOWN_DEFENSE : isMonster ? (rand() < 0.7 ? Pos.FACEUP_ATTACK : Pos.FACEUP_DEFENSE) : Pos.FACEUP_ATTACK);
    used[side].add(`${zone}-${seq}`);
  } else if (where === 3) put(side, card.id, Loc.GRAVE, 0, Pos.FACEUP_ATTACK);
  else if (where === 4) put(side, card.id, Loc.REMOVED, 0, Pos.FACEUP_ATTACK);
  for (const team of [0, 1]) {
    for (let n = roll(4); n > 0; n--) {
      const seq = roll(5), key = `${Loc.MZONE}-${seq}`;
      if (used[team].has(key)) continue;
      used[team].add(key);
      put(team, any(monsters(team)), Loc.MZONE, seq, any([Pos.FACEUP_ATTACK, Pos.FACEUP_ATTACK, Pos.FACEUP_DEFENSE, Pos.FACEDOWN_DEFENSE]));
    }
    for (let n = roll(3); n > 0; n--) {
      const seq = roll(5), key = `${Loc.SZONE}-${seq}`;
      if (used[team].has(key) || !others(team).length) continue;
      used[team].add(key);
      put(team, any(others(team)), Loc.SZONE, seq);
    }
    for (let n = roll(7); n > 0; n--) put(team, any(decks[team].main), Loc.GRAVE, 0, Pos.FACEUP_ATTACK);
    if (rand() < 0.3) for (let n = roll(3); n > 0; n--) put(team, any(decks[team].main), Loc.REMOVED, 0, Pos.FACEUP_ATTACK);
  }
  // Many cards ask for particular others: several of one name on the field, or a Graveyard full of one kind.
  const wanted = [...rel.named, ...rel.themed, ...shuffle(rel.partners, rand).slice(0, 6)].filter((i) => !(data.cards[i].type & TOKEN));
  if (wanted.length && rand() < 0.5) {
    const some = shuffle(wanted, rand).slice(0, 1 + roll(4)), same = rand() < 0.3;
    for (let n = roll(4); n > 0; n--) {
      const i = same ? some[0] : any(some), zone = data.cards[i].type & MONSTER ? Loc.MZONE : Loc.SZONE;
      const seq = data.cards[i].type & 0x80000 ? 5 : roll(5), key = `${zone}-${seq}`;
      if (used[0].has(key)) continue;
      used[0].add(key);
      put(0, i, zone, seq, Pos.FACEUP_ATTACK);
    }
    for (let n = roll(9); n > 0; n--) put(0, any(wanted), Loc.GRAVE, 0, Pos.FACEUP_ATTACK);
    for (let n = roll(3); n > 0; n--) put(0, any(wanted), Loc.HAND, 0);
  }
  // A few need a great many cards somewhere: a huge Graveyard, or a full hand on the other side.
  if (rand() < 0.04) for (const team of [0, 1]) for (let n = 20 + roll(25); n > 0; n--) put(team, any(decks[team].main), Loc.GRAVE, 0, Pos.FACEUP_ATTACK);
  if (rand() < 0.08) for (let n = 3 + roll(6); n > 0; n--) put(1, any(decks[1].main), Loc.HAND, 0);
  // Every named card at once, some on the field and the rest in hand or Graveyard.
  if (rel.named.length > 1 && rand() < 0.3) {
    rel.named.slice(0, 8).forEach((i) => {
      if (data.cards[i].type & (TOKEN | EXTRA)) return;
      const to = roll(3), zone = data.cards[i].type & MONSTER ? Loc.MZONE : Loc.SZONE, seq = data.cards[i].type & 0x80000 ? 5 : roll(5), key = `${zone}-${seq}`;
      if (to === 0 && !used[0].has(key)) { used[0].add(key); put(0, i, zone, seq, Pos.FACEUP_ATTACK); }
      else put(0, i, to === 1 ? Loc.HAND : Loc.GRAVE, 0, Pos.FACEUP_ATTACK);
    });
  }
  // Now and then it starts in the hand for sure.
  if (where === 0) put(0, card.id, Loc.HAND, 0);
  return setup;
}

// A player that tries everything it is offered, preferring the card under test.
function explorer(rand, mine, note) {
  const roll = (n) => Math.floor(rand() * n), some = (n, k) => shuffle([...Array(n).keys()], rand).slice(0, k).sort((a, b) => a - b);
  let turn = -1, done = 0;
  return (m, ctx) => {
    if (ctx.view.turn !== turn) { turn = ctx.view.turn; done = 0; }
    const tired = ++done > 60;
    switch (m.type) {
      case M.SELECT_IDLECMD: {
        const options = [];
        for (const [list, action, weight] of [[m.activates, Idle.SELECT_ACTIVATE, 10], [m.special_summons, Idle.SELECT_SPECIAL_SUMMON, 8], [m.summons, Idle.SELECT_SUMMON, 6],
          [m.monster_sets, Idle.SELECT_MONSTER_SET, 2], [m.spell_sets, Idle.SELECT_SPELL_SET, 3], [m.pos_changes, Idle.SELECT_POS_CHANGE, 1]])
          list.forEach((c, index) => options.push({ action, index, w: c.code === mine ? weight * 5 : weight }));
        if (m.to_bp) options.push({ action: Idle.TO_BP, index: null, w: 8 });
        if (m.to_ep) options.push({ action: Idle.TO_EP, index: null, w: tired ? 1000 : 4 });
        let x = rand() * options.reduce((a, o) => a + o.w, 0);
        const o = options.find((q) => (x -= q.w) <= 0) ?? options[0];
        return { type: R.SELECT_IDLECMD, action: o.action, index: o.index };
      }
      case M.SELECT_BATTLECMD: {
        if (m.chains.length && !tired && rand() < 0.6) return { type: R.SELECT_BATTLECMD, action: Battle.SELECT_CHAIN, index: roll(m.chains.length) };
        if (m.attacks.length && (rand() < 0.85 || !(m.to_m2 || m.to_ep))) return { type: R.SELECT_BATTLECMD, action: Battle.SELECT_BATTLE, index: roll(m.attacks.length) };
        return { type: R.SELECT_BATTLECMD, action: m.to_m2 ? Battle.TO_M2 : Battle.TO_EP, index: null };
      }
      case M.SELECT_CHAIN: {
        const own = m.selects.findIndex((c) => c.code === mine);
        if (own >= 0 && !tired) return { type: R.SELECT_CHAIN, index: own };
        if (m.selects.length && (m.forced || !tired && rand() < 0.45)) return { type: R.SELECT_CHAIN, index: roll(m.selects.length) };
        return { type: R.SELECT_CHAIN, index: null };
      }
      case M.SELECT_CARD: {
        const k = Math.min(m.selects.length, Math.max(m.min, 1) + roll(Math.max(1, m.max - Math.max(m.min, 1) + 1)));
        const own = m.selects.findIndex((c) => c.code === mine);
        const picked = some(m.selects.length, k);
        if (own >= 0 && !picked.includes(own) && picked.length) picked[0] = own;
        return { type: R.SELECT_CARD, indicies: [...new Set(picked)].sort((a, b) => a - b) };
      }
      case M.SELECT_TRIBUTE: return { type: R.SELECT_TRIBUTE, indicies: some(m.selects.length, ctx.retries ? m.min + roll(m.max - m.min + 1) : m.min) };
      case M.SELECT_UNSELECT_CARD: {
        if (m.can_finish && (rand() < 0.4 || !m.select_cards.length || tired)) return { type: R.SELECT_UNSELECT_CARD, index: null };
        return { type: R.SELECT_UNSELECT_CARD, index: m.select_cards.length ? roll(m.select_cards.length) : null };
      }
      case M.SELECT_SUM: return { type: R.SELECT_SUM, indicies: findSum({ ...m, selects: m.selects }) };
      case M.SELECT_EFFECTYN: return { type: R.SELECT_EFFECTYN, yes: !tired && rand() < 0.9 };
      case M.SELECT_YESNO: return { type: R.SELECT_YESNO, yes: !tired && rand() < 0.8 };
      case M.SELECT_OPTION: return { type: R.SELECT_OPTION, index: roll(m.options.length) };
      case M.SELECT_POSITION: { const all = [1, 4, 8, 2].filter((p) => m.positions & p); return { type: R.SELECT_POSITION, position: all[roll(all.length)] }; }
      case M.ANNOUNCE_RACE: return { type: R.ANNOUNCE_RACE, races: shuffle(bits(m.available), rand).slice(0, m.count) };
      case M.ANNOUNCE_ATTRIB: return { type: R.ANNOUNCE_ATTRIB, attributes: shuffle(bits(m.available), rand).slice(0, m.count).map(Number) };
      case M.ANNOUNCE_NUMBER: return { type: R.ANNOUNCE_NUMBER, value: roll(m.options.length) };
      case M.ANNOUNCE_CARD: { const all = declarable(data, m.opcodes), c = all[roll(all.length)]; return { type: R.ANNOUNCE_CARD, card: c.alias || c.id }; }
      default: return null; // places, sorting, counters: the CPU's answer is the only one there is
    }
  };
}

const nameOf = (code) => data.cards[code]?.name ?? `#${code}`;
// What the duel screen or the CPU would have trouble with.
function inspect(m, view, note) {
  const need = (code, what) => { if (code && !data.cards[code]) note(`${what} names a card that isn't in data.cards: ${code}`); };
  for (const side of [view.me, view.opp]) for (const zone of [side.hand, side.monsters, side.spells, side.grave, side.banished, side.extra]) for (const c of zone) need(c?.code, "the board");
  if (m.code) need(m.code, "a question");
  for (const list of [m.selects, m.activates, m.chains, m.select_cards, m.summons, m.special_summons]) if (list) for (const c of list) need(c.code, "a question");
  const selects = m.type === M.SELECT_CARD ? m.selects : m.type === M.SELECT_UNSELECT_CARD ? m.select_cards : [];
  // The other side's face-down cards on the field, and cards in its hand, are meant to be blind. Nothing else should be.
  if (selects.some((c) => c.controller !== m.player && !c.code)) note(`a choice has no card to show (${nameOf(view.source)})`);
  // A card picked or activated on the table needs a place there to be clicked.
  const zones = (c) => { const side = c.controller === m.player ? view.me : view.opp; return { [Loc.HAND]: side.hand, [Loc.MZONE]: side.monsters, [Loc.SZONE]: side.spells }[c.location]; };
  const clickable = m.type === M.SELECT_CARD || m.type === M.SELECT_TRIBUTE ? m.selects : m.type === M.SELECT_UNSELECT_CARD ? [...m.select_cards, ...m.unselect_cards]
    : m.type === M.SELECT_IDLECMD ? [...m.activates, ...m.summons, ...m.special_summons, ...m.pos_changes, ...m.monster_sets, ...m.spell_sets] : m.type === M.SELECT_BATTLECMD ? [...m.attacks, ...m.chains] : [];
  for (const c of clickable) {
    if (zones(c) && !zones(c)[c.sequence]) note(`${M[m.type]} offers a card at a place the screen shows as empty (${nameOf(view.source || c.code)})`);
    const reachable = [Loc.HAND, Loc.MZONE, Loc.SZONE, Loc.GRAVE, Loc.REMOVED].includes(c.location) || [Loc.DECK, Loc.EXTRA].includes(c.location) && c.controller === m.player;
    if ((m.type === M.SELECT_IDLECMD || m.type === M.SELECT_BATTLECMD) && !reachable) note(`${M[m.type]} offers a card the screen has nowhere to click (${nameOf(c.code)}, location ${c.location})`);
  }
  if (m.type === M.SELECT_CARD && m.min > m.selects.length) note(`asked for more cards than offered (${nameOf(view.source)})`);
  if (m.type === M.SELECT_SUM && !findSum(m).length) note(`no choice of cards adds up (${nameOf(view.source)})`);
  if (m.type === M.ANNOUNCE_CARD && !declarable(data, m.opcodes).length) note(`no card can be declared (${nameOf(view.source)})`);
  // The screen names the card, or the plain summon, where a choice has no wording of its own.
  if (m.type === M.SELECT_OPTION) for (const o of m.options) if (!describe(data, o) && !data.cards[Number(BigInt(o) >> 20n)] && BigInt(o) !== 1n) note(`an option has no text (${nameOf(view.source)})`);
}

export async function play(job) {
  const problems = new Set(), has = {}, ran = {}, chained = new Set();
  const note = (p) => problems.add(p);
  const rand = rng(job.seed * 7 + 1);
  let decks, setup = [], code = 0, rules;
  if (job.kind === "card") {
    pool ??= prepare();
    const card = data.cards[job.code];
    code = card.id;
    const rel = related(card);
    decks = makeDecks(card, rand, rel);
    setup = makeSetup(card, decks, rand, rel);
    if (card.era === 1 && rand() < 0.2) rules = "MODE_MR1"; // as when it meets a GX deck
  } else {
    pool ??= prepare();
    const r = rng(job.seed), upTo = (extra) => pool.list.filter((c) => c.era <= job.era && Boolean(c.type & EXTRA) === extra).map((c) => c.id);
    const deck = () => ({ main: shuffle(upTo(false), r).slice(0, 40), extra: shuffle(upTo(true), r).slice(0, 15) });
    decks = [deck(), deck()];
  }
  // In a card's duel, the CPU sometimes takes over, so that its answers are tried too.
  const cpu = job.kind === "random" ? 1 : [0.1, 0.5, 1][job.seed % 3];
  const lastAnswers = [];
  const ask = [0, 1].map(() => {
    const bot = makeBot(data, rand, { onPlanError: (e) => note(`the CPU stopped looking ahead: ${e.message.split("\n")[0]}`) }), wild = explorer(rand, code);
    return async (m, ctx) => {
      if (job.kind === "card") inspect(m, ctx.view, note);
      let fromBot = null;
      try { fromBot = await bot(m, ctx); } catch (e) { note(`the CPU threw on ${M[m.type]} (${nameOf(ctx.view.source)}): ${e.message.split("\n")[0]}`); }
      const useBot = job.kind === "random" || rand() < cpu && ctx.retries < 2;
      if (useBot && ctx.retries === 1 && lastAnswers[m.player] === "cpu") note(`the CPU's answer was turned down: ${M[m.type]} (${nameOf(ctx.view.source)})`);
      lastAnswers[m.player] = useBot ? "cpu" : "wild";
      return (useBot ? fromBot : wild(m, ctx)) ?? fromBot;
    };
  });
  const onEvents = (events, view) => {
    for (const m of events) if (m.type === M.CHAINING) { chained.add(m.code); if (!data.cards[m.code]) note(`an activation names a card that isn't in data.cards: ${m.code}`); }
    const v = view(0);
    for (const side of [v.me, v.opp]) for (const c of [...side.monsters, ...side.spells]) if (c?.code && !(c.position & Pos.FACEDOWN)) (ran[c.code] ??= new Set()).add("field");
  };
  const limits = job.kind === "card" ? { turns: 12, stepsPerTurn: 10000 } : undefined;
  try {
    const duel = await createDuel({ data, decks, setup, ask, onEvents, seed: job.seed, rules, limits });
    const r = await duel.run();
    for (const line of r.problems) {
      const m = line.match(/^(HAS|RAN) (\d+) (\S+)$/);
      if (m) ((m[1] === "HAS" ? has : ran)[m[2]] ??= new Set()).add(m[3]);
      else note(line.slice(0, 300));
    }
    if (r.stopped === "steps") note("the duel hit the limit on steps in one turn");
    if (r.winner === null) note("the duel broke off without a result");
  } catch (e) { note(e.message.split("\n")[0].slice(0, 300) + (code ? ` (testing ${nameOf(code)})` : "")); }
  const lists = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v]]));
  return { has: lists(has), ran: lists(ran), chained: [...chained], problems: [...problems] };
}
if (!isMainThread) parentPort.on("message", async (job) => parentPort.postMessage(await play(job)));
