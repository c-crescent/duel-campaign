// The CPU player. It only sees what `context.view` shows it, so it never peeks at your cards.
import { OcgResponseType as R, SelectBattleCMDAction as Battle, SelectIdleCMDAction as Idle } from "ocgcore-wasm";
import { Loc, M, Pos, declarable, describe, isFaceDown, sumIsValid } from "./engine.js";
import { makePlanner } from "./planner.js";

const T = { MONSTER: 1, SPELL: 2, TRAP: 4, EFFECT: 0x20, RITUAL: 0x80, QUICK: 0x10000, EQUIP: 0x40000, FIELD: 0x80000, FLIP: 0x200000, TUNER: 0x1000, SYNCHRO: 0x2000 };
// What a card is for is in data.cards[…].role, worked out by card-roles.mjs. These roles point at the other side's cards.
const AGAINST = new Set(["removal", "bounce", "pair", "pick", "hinder", "crossout", "toDefense", "toAttack", "backrow", "removeTrap", "exterminate"]);
const HARMFUL = /destroy|banish|control|target\(s\)|to the GY|return to the hand|change its battle/i;

// What holding a Spell or Trap is worth, on the same scale as a monster's ATK, for choosing what to give up or fetch.
const KEEP = { draw: 3000, sweep: 2700, pair: 2400, removal: 2300, bounce: 2000, revive: 2200, storm: 2000, fusion: 1800, negate: 1700, ritual: 1700, backrow: 1600, hinder: 1500, shield: 1300, boost: 1200, field: 1200, minor: 600, never: 100 };

// The view with their face-down monsters that we have seen before filled in, such as one turned down by Book of Moon.
export function recall(v) {
  const monsters = v.opp.monsters.map((c) => (c?.known ? { ...c, ...c.known, hidden: false } : c));
  return { ...v, opp: { ...v.opp, monsters } };
}

const PATIENCE = 120; // questions in one turn before the CPU stops starting anything new

// How often in one turn the CPU starts a card's effect.
export const turnLimit = (d) => (d.role === "pick" ? 4 : d.type & T.MONSTER ? 1 : 2);

// False for an effect that would cost us more than it brings on this board. `used` counts this turn's activations.
export function worthIt(data, code, v, used = {}) {
  const d = data.cards[code], theirs = v.opp.monsters.filter(Boolean), mine = v.me.monsters.filter(Boolean);
  const back = v.opp.spells.filter(Boolean).length, up = mine.filter((c) => !isFaceDown(c.position));
  const size = (list) => list.reduce((a, c) => a + (c.hidden ? 1400 : Math.max(c.atk, 0)), 0);
  switch (d?.role) {
    // These must pick a card, and would pick our own when they have too few.
    case "removal": case "pick": return theirs.length + back > 0;
    case "storm": case "backrow": return back > 0;
    // These change one of their monsters, and have only ours to point at when they have none.
    case "hinder": case "toDefense": case "toAttack": return theirs.length > 0;
    case "crossout": return theirs.some((c) => isFaceDown(c.position));
    // Only their face-up monsters can be banished. BLS's second attack is another effect, asked for in battle.
    case "banisher": return !mainPhase(v) || theirs.some((c) => !isFaceDown(c.position));
    // Judgment Dragon stays; everything else goes.
    case "wipeOthers": return size(theirs) + 1500 * back > size(mine.filter((c) => c.code !== code)) + 1500 * v.me.spells.filter(Boolean).length;
    case "tribe": return tribeGain(data, v, bestRace(data, v)) > 0;
    // Scapegoat and the like in our own turn only take up zones and, for some, the turn's Summons.
    case "shield": return !(v.turnPlayer === v.player && mainPhase(v));
    case "field": return v.me.spells[5]?.code !== code && fieldHelps(data, d, v);
    // Terra Firma gives up a HERO for ATK until the End Phase: only to get past a monster, or to finish the duel.
    case "tributePump": {
      const me = mine.find((c) => c.code === code), give = Math.max(0, ...up.filter((c) => c !== me && /^Elemental HERO/.test(data.cards[c.code].name)).map((c) => c.atk));
      if (!me || !give) return false;
      const walls = theirs.map((c) => (c.hidden ? 1400 : c.position & Pos.ATTACK ? c.atk : c.def));
      return walls.some((w) => me.atk <= w && me.atk + give > w) || !theirs.length && me.atk < v.opp.lp && me.atk + give >= v.opp.lp;
    }
    case "bounce": return theirs.length > 0;
    case "pair": return theirs.length + back >= 2;
    case "wipe": return size(theirs) + 1500 * back > size(mine) + 1500 * v.me.spells.filter(Boolean).length;
    // Dark Strike Fighter gives up monsters for 200 damage a Level: only to finish the duel.
    case "burn": return v.opp.lp <= mine.reduce((a, c) => a + 200 * (data.cards[c.code].level & 0xff), 0);
    // Sirocco adds every Blackwing's ATK to one of them, and then only that one may attack. Worth it when nothing
    // could attack successfully without it, or when it finishes the duel.
    case "allIn": {
      if (used[code] || !theirs.length) return false;
      const wall = (c) => (c.hidden ? 1400 : c.position & Pos.ATTACK ? c.atk : c.def);
      const pumped = up.filter((c) => /^Blackwing/.test(data.cards[c.code].name)).reduce((a, c) => a + c.atk, 0);
      const stuck = up.every((x) => theirs.every((t) => x.atk <= wall(t)));
      return theirs.some((t) => pumped > wall(t) && (stuck || t.position & Pos.ATTACK && pumped - t.atk >= v.opp.lp));
    }
    case "waste": return false;
    default: return true;
  }
}

const mainPhase = (v) => v.phase === 4 || v.phase === 256;

// Tribe-Infecting Virus: what destroying every face-up monster of a Type takes from them, less what it takes from us.
function tribeGain(data, v, race) {
  const lost = (side) => side.monsters.filter((c) => c && !c.hidden && !isFaceDown(c.position) && BigInt(data.cards[c.code].race) === race)
    .reduce((a, c) => a + 500 + Math.max(c.atk, 0), 0);
  return lost(v.opp) - lost(v.me);
}
const bestRace = (data, v) => v.opp.monsters.filter((c) => c && !c.hidden && !isFaceDown(c.position))
  .map((c) => BigInt(data.cards[c.code].race)).sort((a, b) => tribeGain(data, v, b) - tribeGain(data, v, a))[0] ?? 0n;

const RACES = { "Beast-Warrior": 0x8000, "Winged Beast": 0x200, "Sea Serpent": 0x40000, Warrior: 0x1, Spellcaster: 0x2, Fairy: 0x4, Fiend: 0x8, Zombie: 0x10, Machine: 0x20,
  Aqua: 0x40, Pyro: 0x80, Rock: 0x100, Plant: 0x400, Insect: 0x800, Thunder: 0x1000, Dragon: 0x2000, Beast: 0x4000, Dinosaur: 0x10000, Fish: 0x20000, Reptile: 0x80000 };
const ATTRIBUTES = { EARTH: 0x1, WATER: 0x2, FIRE: 0x4, WIND: 0x8, LIGHT: 0x10, DARK: 0x20 };
const KINDS_NAMED = new RegExp(`\\b(${[...Object.keys(RACES), ...Object.keys(ATTRIBUTES)].join("|")})\\b`, "g");

// A Field Spell that names Types or Attributes is only for a duel where it does more for us than for them.
export function fieldHelps(data, d, v) {
  let gain = 0, named = false;
  for (const part of d.desc.split(/\.|\balso\b/)) {
    const sign = /\b(gains?|increase)/i.test(part) ? 1 : /\b(loses?|decrease)/i.test(part) ? -1 : 0;
    const kinds = sign ? [...part.matchAll(KINDS_NAMED)].map(([name]) => name) : [];
    if (!kinds.length) continue;
    named = true;
    const fits = (c) => Boolean(c?.code) && Boolean(data.cards[c.code].type & T.MONSTER)
      && kinds.some((k) => (RACES[k] ? BigInt(data.cards[c.code].race) === BigInt(RACES[k]) : data.cards[c.code].attribute === ATTRIBUTES[k]));
    const ours = [...v.me.monsters, ...v.me.hand].filter(fits).length, theirs = v.opp.monsters.filter(fits).length;
    gain += sign * (ours - theirs);
  }
  return !named || gain > 0;
}

// What a card adds to ATK and to DEF, going by its text. A card that doesn't say is taken to add 700 to either.
function boosts(d) {
  const amount = (stat) => Number(d.desc.match(new RegExp(`${stat}\\b[^.]*? by (\\d+)|(\\d+) ${stat}\\b`))?.slice(1).find(Boolean) ?? 0);
  const atk = amount("ATK"), def = amount("DEF");
  return atk || def ? { atk, def } : { atk: 700, def: 700 };
}

// The battle going on, as our monster against theirs. Null between attacks.
function fighting(v) {
  if (!v.battle) return null;
  const { attacker, target } = v.battle, ours = attacker.controller === v.player;
  const at = (c) => c && (c.controller === v.player ? v.me : v.opp).monsters[c.sequence];
  const a = at(attacker), t = at(target);
  return a ? { ours, mine: ours ? a : t, theirs: ours ? t : a, direct: !target } : null;
}

// True when a card that raises ATK or DEF would change how this battle ends.
function turnsTheFight(d, f) {
  if (!f || f.direct || !f.mine || !f.theirs || f.theirs.hidden) return false;
  const up = boosts(d), inAttack = (c) => (c.position & Pos.ATTACK) !== 0;
  const add = inAttack(f.mine) ? up.atk : up.def;
  const own = inAttack(f.mine) ? f.mine.atk : f.mine.def;
  const other = f.ours && !inAttack(f.theirs) ? f.theirs.def : f.theirs.atk;
  if (!add) return false;
  return f.ours ? own <= other && own + add > other : own <= other && own + add >= other;
}

// True when their attack going on would cost us something: life points, or the monster attacked.
function costsUs(f) {
  if (!f || f.ours) return false;
  if (f.direct || !f.mine) return true;
  return f.mine.position & Pos.ATTACK ? f.theirs.atk >= f.mine.atk : f.theirs.atk > f.mine.def;
}

// Cards that negate what others activate, by what they negate. The first kind works while face-up on the field.
const NEGATES = {
  trap: ["Royal Decree", "Jinzo", "Jinzo - Lord", "Talisman of Trap Sealing"],
  spell: ["Imperial Order", "Spell Canceller", "Silent Swordsman LV7", "Talisman of Spell Sealing"],
  equip: ["The Emperor's Holiday"],
};
// These also do so for the rest of the turn once they have resolved.
const NEGATES_THIS_TURN = { trap: ["Trap Stun"] };

// True when activating our card `c`, { code, location, sequence }, would come to nothing, because of a card that is
// face-up or an effect that lasts. A card on the field says so itself; one still in the hand or Set can't.
export function negated(data, c, v) {
  const d = data.cards[c.code];
  if (!d) return false;
  const here = c.location === Loc.MZONE ? v.me.monsters[c.sequence] : c.location === Loc.SZONE ? v.me.spells[c.sequence] : null;
  // A monster that leaves the field as the cost is no longer negated by the time its effect happens.
  if (d.type & T.MONSTER && !(d.type & (T.SPELL | T.TRAP))) return Boolean(here?.disabled) && !/(Tribute|send|banish) this (face-up )?card/i.test(d.desc);
  if (c.location === Loc.GRAVE || c.location === Loc.REMOVED) return false;
  if (here?.disabled) return true;
  const kinds = [d.type & T.TRAP ? "trap" : "spell", ...(d.type & T.EQUIP ? ["equip"] : [])];
  const named = (lists, x) => kinds.some((k) => lists[k]?.includes(data.cards[x.code]?.name));
  return [...v.me.monsters, ...v.me.spells, ...v.opp.monsters, ...v.opp.spells].some((x) => x?.active && named(NEGATES, x))
    || Boolean(v.resolved?.some((x) => named(NEGATES_THIS_TURN, x)));
}

// Cloudians and Berserk Gorilla destroy themselves in face-up Defense Position. One whose effects are negated doesn't.
const diesInDefense = (d, c) => /If this card is in face-up Defense Position, destroy/i.test(d.desc) && !c?.disabled;

// Waboku: for the rest of the turn their monsters can't be destroyed by battle, and they take no damage.
export const safeFromAttacks = (data, v) => Boolean(v.resolved?.some((x) => x.player !== v.player && data.cards[x.code]?.name === "Waboku"));

// Effects that destroy every Spell and Trap of one side or both, Set ones included.
const CLEARS = /destroy (?:all|as many) (?:other )?(?:set |face-down )?(?:cards|spells?(?: cards?)?(?: and |\/)traps?(?: cards?)?) (on the field|on your side|your opponent controls|they control|in their|on your opponent's side)/gi;

// True when an effect still to happen in this chain, such as Heavy Storm, would destroy a card we Set now.
export const setIsDoomed = (data, v) => Boolean(v.pending?.some((x) => [...(data.cards[x.code]?.desc ?? "").matchAll(CLEARS)]
  .some(([, where]) => /on the field/i.test(where) || /on your side/i.test(where) === (x.player === v.player))));

// A Spell or Trap that is better Set than kept in the hand. A Quick-Play Spell only works in their turn if it was Set.
const worthSetting = (d) => Boolean(d) && (d.type & T.TRAP ? d.role !== "never" : Boolean(d.type & T.QUICK) && ["boost", "hinder", "shield", "toDefense"].includes(d.role));

// `plan: false` leaves out looking ahead, for the players inside the planner's own trial duels.
export function makeBot(data, rand, { plan = true, onPlanError = (e) => console.warn("The CPU stopped looking ahead:", e.message) } = {}) {
  const planner = plan ? makePlanner(data, onPlanError) : null;
  const card = (c) => (c?.code ? data.cards[c.code] : null);
  const roll = (n) => Math.floor(rand() * n);
  const best = (list, score) => list.reduce((a, b) => (score(b) > score(a) ? b : a));
  const alive = (zone) => zone.filter(Boolean);
  const inAttack = (c) => (c.position & Pos.ATTACK) !== 0;
  // Cards are declared by their original passcode.
  const anyName = (m) => { const all = declarable(data, m.opcodes), c = all[roll(all.length)]; return c.alias || c.id; };
  let turn = -1, used = {}, attacker = null, target = null, declared = null, asked = 0, drewFirst = false;

  // What a monster threatens us with / how hard it is to beat.
  const wall = (c) => (c.hidden ? 1400 : inAttack(c) ? c.atk : c.def);
  const worth = (c) => { const d = card(c); return !d ? 1000 : d.type & T.MONSTER ? Math.max(c.atk ?? d.atk, 0) + (d.type & T.EFFECT ? 300 : 0) : 1500; };

  // What a card of our own is worth to keep.
  const keep = (d) => !d ? 1000 : d.type & T.MONSTER ? d.atk + (d.type & T.FLIP ? 900 : d.type & T.EFFECT ? 300 : 0) - (d.level >= 5 ? 500 : 0) : KEEP[d.role] ?? 1500;
  // The most their face-up monsters can hit us with. A Set monster has not shown that it can.
  const power = (theirs) => Math.max(0, ...theirs.filter((c) => !isFaceDown(c.position)).map((c) => c.atk));
  const total = (list) => list.reduce((a, c) => a + worth(c), 0);
  // Would a monster left in Attack Position with this ATK be run over? One it can beat first is no danger to it.
  function runOver(atk, theirs) {
    const up = theirs.filter((c) => !isFaceDown(c.position)).sort((a, b) => b.atk - a.atk);
    if (up.length && atk > wall(up[0])) up.shift();
    return up.some((c) => c.atk > atk);
  }

  // Amazoness Spellcaster: which of ours and which of theirs to swap original ATK between, and how much more an attack
  // then gets.
  function bestSwap(v) {
    const theirs = alive(v.opp.monsters);
    // What the best single attack brings: the damage, and something for the monster destroyed.
    const attack = (atk, targets) => Math.max(0, ...targets.filter((t) => !t.hidden).map((t) => (inAttack(t) ? (atk > t.atk ? atk - t.atk + 500 : 0) : atk > t.def ? 500 : 0)));
    let found = null;
    for (const mine of alive(v.me.monsters).filter((c) => inAttack(c) && /Amazoness/.test(card(c).name)))
      for (const other of faceUp(theirs)) {
        const gives = card(mine).atk, gets = card(other).atk;
        const after = theirs.map((t) => (t === other ? { ...t, atk: t.atk - gets + gives } : t));
        const gain = attack(mine.atk - gives + gets, after) - attack(mine.atk, theirs);
        if (gain > (found?.gain ?? 0)) found = { mine, other, gain };
      }
    return found;
  }

  const faceUp = (list) => list.filter((c) => c && !isFaceDown(c.position));
  const defensive = (d) => d.def >= d.atk + 500 && d.atk < 1500 && !/Normal Summon/i.test(d.type & T.EFFECT ? d.desc : "");
  const suits = (d, c) => !d.fits || Boolean(d.fits.race & card(c).race || d.fits.attribute & card(c).attribute);
  // Megamorph doubles a monster while its player is behind on life points, and halves it while ahead.
  const helps = (d, v) => d.role === "boost" || d.role === "megamorph" && v.me.lp < v.opp.lp;
  const hurts = (d, v) => AGAINST.has(d.role) || d.role === "megamorph" && v.me.lp > v.opp.lp;

  // How much we want to activate a card in our own turn. 0 is never.
  function useful(c, d, v) {
    if (negated(data, c, v) || !worthIt(data, c.code, v, used)) return 0;
    const mine = alive(v.me.monsters), theirs = alive(v.opp.monsters), hand = v.me.hand.map(card);
    const back = alive(v.opp.spells), myBack = alive(v.me.spells), myBest = Math.max(0, ...mine.map((x) => x.atk ?? 0));
    switch (d.role) {
      case "draw": return 95;
      case "storm": return back.length > myBack.length ? 85 : 0;
      case "backrow": return back.length ? 80 : 0;
      case "removeTrap": return faceUp(back).some((x) => card(x).type & T.TRAP) ? 80 : 0;
      case "exterminate": return back.some((x) => x.hidden) ? 80 : 0;
      case "sweep": return total(theirs) > total(mine) ? 80 : 0;
      case "soulExchange": return theirs.length && hand.some((x) => x.type & T.MONSTER && x.level >= 5) ? 78 : 0;
      case "removal": return theirs.length ? 75 : 0;
      case "tribe": return 70;
      case "banisher": return 75;
      case "wipeOthers": return 78;
      case "bounce": case "pair": return 75;
      case "pick": return 70;
      case "burn": return 90;
      case "crossout": return theirs.some((x) => isFaceDown(x.position)) ? 75 : 0;
      case "hinder": return (d.type & T.EQUIP ? faceUp(theirs).some((x) => suits(d, x)) : theirs.length) ? 74 : 0;
      case "revive": return [...v.me.grave ?? [], ...v.opp.grave ?? []].some((x) => x && card(x).type & T.MONSTER && card(x).atk >= Math.min(1400, power(theirs) + 1)) ? 72 : 0;
      // Tributes cost cards, so the new monster has to be better than what we have, or take one of theirs.
      case "ritual": return hand.some((x) => x.type & T.MONSTER && x.type & T.RITUAL && (x.atk > myBest || !x.atk && theirs.length)) ? 70 : 0;
      case "fusion": return 60;
      case "toonWorld": return hand.some((x) => x.type & T.MONSTER && /\bToon\b/.test(x.desc)) && v.me.lp > 1500 ? 73 : 0;
      case "field": return v.me.spells[5]?.code === c.code ? 0 : 65;
      case "toDefense": return faceUp(theirs).some((x) => inAttack(x) && x.atk >= myBest && x.def < myBest) ? 62 : 0;
      case "toAttack": return theirs.some((x) => !inAttack(x) && (x.hidden || x.atk < myBest && x.def >= myBest)) && myBest >= 1500 ? 62 : 0;
      case "megamorph": case "boost":
        if (!(d.type & T.EQUIP)) return d.type & T.QUICK || d.type & T.TRAP ? 0 : 40; // the rest wait for a battle
        return faceUp(helps(d, v) ? mine : hurts(d, v) ? theirs : []).some((x) => suits(d, x)) ? 40 : 0;
      case "offering": return v.me.lp > 2500 && hand.some((x) => x.type & T.MONSTER && x.level < 5 && x.atk >= 1200) ? 45 : 0;
      case "finisher": return v.opp.lp <= 1000 ? 90 : 0;
      case "swap": return bestSwap(v) ? 40 : 0;
      case "shield": case "never": return 0;
      default: return 45; // life, search, negate, minor and monster effects
    }
  }

  // Would this monster, next to the ones already face-up, make the Levels of a Synchro Monster we own?
  // Only a good reason to summon it if that Synchro Monster beats everything it uses up.
  function setsUpSynchro(d, v) {
    const synchros = (v.me.extra ?? []).filter(Boolean).map(card).filter((x) => x.type & T.SYNCHRO);
    if (!synchros.length) return false;
    const field = faceUp(v.me.monsters).map((x) => ({ d: card(x), atk: x.atk ?? 0 })).filter((x) => !(x.d.type & T.SYNCHRO));
    // Every way of taking some of them along with the new monster; exactly one of the group is a Tuner.
    let groups = [{ tuners: d.type & T.TUNER ? 1 : 0, level: d.level & 0xff, atk: d.atk, size: 1 }];
    for (const x of field) groups = groups.concat(groups.map((g) => ({ tuners: g.tuners + (x.d.type & T.TUNER ? 1 : 0), level: g.level + (x.d.level & 0xff), atk: Math.max(g.atk, x.atk), size: g.size + 1 })));
    return groups.some((g) => g.size > 1 && g.tuners === 1 && synchros.some((s) => (s.level & 0xff) === g.level && s.atk > g.atk));
  }

  // A Spell that draws or fetches, to be used while the Normal Summon is still to come, so that it can be what's found.
  // One that forbids Special Summons waits while there is one to make.
  function drawFirst(m) {
    if (!m.summons.length && !m.monster_sets.length) return -1;
    return m.activates.findIndex((c) => {
      const d = card(c);
      return d.role === "draw" && d.type & T.SPELL && (used[c.code] ?? 0) < turnLimit(d)
        && !(m.special_summons.length && /cannot Special Summon/i.test(d.desc));
    });
  }

  function idle(m, v) {
    const early = drawFirst(m);
    drewFirst = early >= 0;
    if (drewFirst) {
      used[m.activates[early].code] = (used[m.activates[early].code] ?? 0) + 1;
      return { type: R.SELECT_IDLECMD, action: Idle.SELECT_ACTIVATE, index: early };
    }
    const mine = alive(v.me.monsters), theirs = alive(v.opp.monsters);
    const threat = power(theirs), beatable = (atk) => theirs.some((t) => atk > wall(t));
    const back = alive(v.opp.spells).length, myBack = alive(v.me.spells).length;
    const options = [];
    const add = (action, index, score) => { if (score > 0) options.push({ action, index, score }); };

    m.summons.forEach((c, i) => {
      const d = card(c), tributes = d.level >= 10 && d.atk < 0 ? 3 : d.level >= 7 ? 2 : d.level >= 5 ? 1 : 0;
      // Slifer's ATK is "?": 1000 for each card left in the hand.
      const atk = d.atk < 0 && /for each card in your hand/i.test(d.desc) ? 1000 * (v.me.hand.length - 1) : d.atk;
      if (c.location === Loc.MZONE) return add(Idle.SELECT_SUMMON, i, 20); // a Gemini Monster gaining its effect
      if (!tributes && setsUpSynchro(d, v)) return add(Idle.SELECT_SUMMON, i, 68);
      // A wall, such as Giant Soldier of Stone, is Set rather than Summoned to be run over.
      if (!tributes && defensive(d) && !beatable(d.atk) && m.monster_sets.some((x) => x.code === c.code)) return add(Idle.SELECT_SUMMON, i, 2);
      if (!tributes && d.name === "Lord of D." && v.me.hand.some((x) => card(x)?.name === "The Flute of Summoning Dragon")) return add(Idle.SELECT_SUMMON, i, 69);
      if (tributes) {
        const cost = mine.map((x) => x.atk ?? 0).sort((a, b) => a - b).slice(0, tributes).reduce((a, b) => Math.max(a, b), 0);
        if (atk > cost + 200 && (atk > threat || cost < threat)) add(Idle.SELECT_SUMMON, i, 60 + atk / 100);
      } else if (!(d.type & T.FLIP) && d.atk >= 1000 && (d.atk >= threat || !theirs.length)) add(Idle.SELECT_SUMMON, i, 45 + d.atk / 100);
      else if (!(d.type & T.FLIP)) add(Idle.SELECT_SUMMON, i, 3);
    });
    m.monster_sets.forEach((c, i) => {
      const d = card(c);
      if (d.level < 5) add(Idle.SELECT_MONSTER_SET, i, d.type & T.FLIP ? 52 : defensive(d) ? 40 + d.def / 200 : 25 + d.def / 100);
    });
    m.special_summons.forEach((c, i) => {
      // A Synchro Summon trades monsters for one, so it must be stronger than what we have or than what we face.
      const d = card(c), strongest = Math.max(0, ...mine.map((x) => x.atk ?? 0));
      add(Idle.SELECT_SPECIAL_SUMMON, i, d && d.type & T.SYNCHRO && d.atk <= strongest && d.def <= threat ? 0 : 70);
    });
    m.activates.forEach((c, i) => {
      const d = card(c);
      if ((used[c.code] ?? 0) >= turnLimit(d)) return;
      const s = useful(c, d, v);
      add(Idle.SELECT_ACTIVATE, i, s);
    });
    m.pos_changes.forEach((c, i) => {
      const me = v.me.monsters[c.sequence], d = card(me);
      if (!d) return;
      if (inAttack(me)) { if (me.atk < threat && !beatable(me.atk) && !diesInDefense(d, me)) add(Idle.SELECT_POS_CHANGE, i, 20); }
      else if (d.type & T.FLIP && isFaceDown(me.position)) add(Idle.SELECT_POS_CHANGE, i, 44);
      else if (d.atk >= 1000 && (d.atk > threat || beatable(d.atk) && d.atk >= d.def && !runOver(d.atk, theirs))) add(Idle.SELECT_POS_CHANGE, i, 43);
    });
    if (myBack < 4) m.spell_sets.forEach((c, i) => {
      if (worthSetting(card(c))) add(Idle.SELECT_SPELL_SET, i, 30);
    });

    let pick = null;
    if (options.length) {
      pick = best(options, (o) => o.score);
    }
    if (pick) {
      if (pick.action === Idle.SELECT_ACTIVATE) { const c = m.activates[pick.index].code; used[c] = (used[c] ?? 0) + 1; }
      return { type: R.SELECT_IDLECMD, action: pick.action, index: pick.index };
    }
    const canFight = !safeFromAttacks(data, v) && mine.some((c) => !isFaceDown(c.position) && inAttack(c) && (!theirs.length || theirs.some((t) => c.atk > wall(t))));
    if (m.to_bp && (canFight || !m.to_ep)) return { type: R.SELECT_IDLECMD, action: Idle.TO_BP, index: null };
    return { type: R.SELECT_IDLECMD, action: Idle.TO_EP, index: null };
  }

  // How good it is for this attacker to go after that monster. 0 or less is not worth it.
  function prize(me, t, ahead) {
    if (t.hidden) return me.atk >= 1400 ? 1000 - me.atk / 10 : 0; // the smallest that is likely to get through
    const guard = wall(t), spare = me.atk - guard;
    // A token or other weak monster still blocks, so beating it is never worth nothing.
    if (spare > 0) return Math.max(1, worth(t) + (inAttack(t) ? 500 : 0) - me.atk / 10); // the smallest monster that wins
    // Both are destroyed: worth it when theirs is the better monster, or when it leaves us with more of them.
    return spare === 0 && inAttack(t) ? worth(t) - worth(me) + (ahead ? 100 : 0) : 0;
  }

  function battle(m, v) {
    const theirs = alive(v.opp.monsters);
    const plans = [];
    if (safeFromAttacks(data, v)) return plans;
    m.attacks.forEach((c, index) => {
      const me = v.me.monsters[c.sequence], atk = me?.atk ?? 0;
      if (atk <= 0) return;
      // Winning outright comes before everything. Otherwise clear their monsters first, then hit them.
      const from = { index, atk, sequence: c.sequence, direct: c.can_direct && theirs.length > 0 };
      if (!theirs.length || c.can_direct) plans.push({ ...from, target: null, score: atk >= v.opp.lp ? 1e6 : atk });
      for (const t of theirs) { const score = prize(me, t, alive(v.me.monsters).length > theirs.length); if (score > 0) plans.push({ ...from, target: t, score: 10000 + score }); }
    });
    // The best first. The one declared is noted for the questions that follow.
    return plans.sort((a, b) => b.score - a.score);
  }

  function declare(m, p) {
    if (!p) return endBattle(m);
    attacker = p.atk; target = p.target; declared = p;
    return { type: R.SELECT_BATTLECMD, action: Battle.SELECT_BATTLE, index: p.index };
  }

  // Their monsters changed during our attack, such as by Call of the Haunted: is it still worth going on with? If so,
  // the target is chosen afresh.
  function goOn(v) {
    const me = declared && v.me.monsters[declared.sequence], theirs = alive(v.opp.monsters);
    if (!me || safeFromAttacks(data, v)) return false;
    attacker = me.atk; target = null;
    if (!theirs.length || declared.direct) return true; // straight at the player, past any monsters
    const ahead = alive(v.me.monsters).length > theirs.length;
    const found = best(theirs, (t) => prize(me, t, ahead));
    if (prize(me, found, ahead) <= 0) return false;
    target = found;
    return true;
  }

  function endBattle(m) {
    const act = (action, index = null) => ({ type: R.SELECT_BATTLECMD, action, index });
    if (m.to_m2 || m.to_ep) return act(m.to_m2 ? Battle.TO_M2 : Battle.TO_EP);
    // Some monsters must attack: the phase can't end until they have.
    return m.attacks.length ? act(Battle.SELECT_BATTLE, roll(m.attacks.length)) : act(Battle.SELECT_CHAIN, roll(m.chains.length));
  }

  function chain(m, v) {
    const pass = { type: R.SELECT_CHAIN, index: null };
    if (!m.selects.length) return pass;
    const mine = alive(v.me.monsters), theirs = alive(v.opp.monsters), back = alive(v.opp.spells);
    const battlePhase = v.phase >= 8 && v.phase <= 128, ours = v.turnPlayer === v.player;
    const good = m.selects.map((c, index) => ({ c, index, d: card(c) })).filter(({ c, d }) => {
      if (!d || m.forced) return true;
      if (negated(data, c, v) || !worthIt(data, c.code, v, used)) return false;
      if (ours && safeFromAttacks(data, v) && (d.role === "pump" || d.role === "boost")) return false;
      // Never negate a link of our own, such as Stardust Dragon answering our Bottomless Trap Hole.
      if (v.pending?.at(-1)?.player === v.player && (d.role === "negate" || /negate (the|that) (activation|effect|summon)|and negate/i.test(d.desc))) return false;
      // Kalut: not for an attack that already wins, or that would fail anyway.
      if (d.role === "pump" && ours && attacker !== null) {
        if (!target) return attacker < v.opp.lp && attacker + 1400 >= v.opp.lp;
        return target.hidden || attacker <= wall(target) && attacker + 1400 > wall(target);
      }
      if (d.type & T.MONSTER) return d.role !== "finisher";             // our own trigger effects
      if (d.role === "never" || d.role === "finisher") return false;
      // A card that raises ATK or DEF is kept for a battle it turns round.
      if (d.role === "boost") return turnsTheFight(d, fighting(v)) && !(used[c.code] ?? 0);
      if (v.lastActor !== 1 - v.player) return false;                    // don't answer ourselves
      const fight = !ours && battlePhase;
      if (d.role === "shield") return fight && costsUs(fighting(v));
      if (d.role === "backrow") return back.length > 0;
      if (d.role === "sweep") return total(theirs) > total(mine);
      return (used[c.code] ?? 0) < 2;
    });
    if (!good.length) return m.forced ? { ...pass, index: 0 } : pass;
    const g = good[roll(good.length)];
    used[g.c.code] = (used[g.c.code] ?? 0) + 1;
    return { type: R.SELECT_CHAIN, index: g.index };
  }

  // Order the choices by how much we want to pick them.
  function ranked(selects, hint, v) {
    const now = (c) => {
      const side = c.controller === v.player ? v.me : v.opp;
      const zone = c.location === Loc.MZONE ? side.monsters : c.location === Loc.SZONE ? side.spells : null;
      return zone?.[c.sequence] ?? c;
    };
    const score = (c) => {
      const n = now(c), mine = c.controller === v.player, w = worth(n);
      const source = card({ code: v.source }), onField = c.location & (Loc.MZONE | Loc.SZONE);
      if (/attack target/i.test(hint)) {
        if (target && c.controller === target.controller && c.sequence === target.sequence) return 20000;
        return attacker > wall(n) ? 5000 + (inAttack(n) ? attacker - wall(n) : 100) : -wall(n);
      }
      if (source?.role === "allIn" && onField) return (inAttack(n) ? 10000 : 0) + (n.atk ?? 0);
      if (/discard|Tribute|Material/i.test(hint)) return mine ? -(onField ? w : keep(card(n))) : 5000 + w; // Soul Exchange tributes theirs
      // The engine's question often doesn't say whether the effect is good or bad for the target, but the card's role does.
      if (source && onField && helps(source, v)) return mine ? 5000 + w : -w;
      if (source && onField && hurts(source, v)) return mine ? -w : 5000 + w;
      if (/add to your hand/i.test(hint)) return keep(card(n)) + (mine ? 1 : 0);
      if (/card\(s\) to Set/i.test(hint) && c.location === Loc.HAND) return (worthSetting(card(n)) ? 10000 : 0) + keep(card(n));
      if (/Special Summon|equip/i.test(hint)) return mine ? w + 1 : w;
      if (HARMFUL.test(hint) || onField) return mine ? -w : 5000 + w;
      return w;
    };
    const swap = card({ code: v.source })?.role === "swap" ? bestSwap(v) : null;
    const swapped = (c) => swap && c.location === Loc.MZONE && c.sequence === (c.controller === v.player ? swap.mine : swap.other).sequence;
    return selects.map((c, i) => ({ i, s: swapped(c) ? 30000 : score(c) })).sort((a, b) => b.s - a.s).map((x) => x.i);
  }

  // Tributes that add up, using the cards we would miss least.
  function cheapest(m, v) {
    const order = ranked(m.selects, "Tribute", v);
    return findSum({ ...m, selects: order.map((i) => m.selects[i]) }).map((i) => order[i]);
  }

  // Declining everything optional gets us out of any loop we caused ourselves.
  function decline(m) {
    switch (m.type) {
      case M.SELECT_IDLECMD: return { type: R.SELECT_IDLECMD, action: m.to_ep ? Idle.TO_EP : Idle.TO_BP, index: null };
      case M.SELECT_BATTLECMD: return endBattle(m);
      case M.SELECT_CHAIN: return { type: R.SELECT_CHAIN, index: m.forced ? 0 : null };
      case M.SELECT_EFFECTYN: return { type: R.SELECT_EFFECTYN, yes: false };
      case M.SELECT_YESNO: return { type: R.SELECT_YESNO, yes: false };
      default: return null;
    }
  }

  function answer(m, { hint, view: v }) {
    if (v.turn !== turn) { turn = v.turn; used = {}; asked = 0; }
    if (++asked > PATIENCE) { const a = decline(m); if (a) return a; }
    const top = (n) => ranked(m.selects, hint, v).slice(0, n).sort((a, b) => a - b);
    switch (m.type) {
      case M.SELECT_IDLECMD: return idle(m, v);
      case M.SELECT_BATTLECMD: return declare(m, battle(m, v)[0]);
      case M.SELECT_CHAIN: return chain(m, v);
      case M.SELECT_CARD: return { type: R.SELECT_CARD, indicies: top(Math.max(m.min, 1)) };
      case M.SELECT_TRIBUTE: return { type: R.SELECT_TRIBUTE, indicies: ranked(m.selects, "Tribute", v).slice(0, m.min) };
      case M.SELECT_UNSELECT_CARD:
        // Finishing before anything is chosen would cancel, for example the cost of an attack we just declared.
        return { type: R.SELECT_UNSELECT_CARD, index: !m.select_cards.length || (m.can_finish && m.unselect_cards.length) ? null : ranked(m.select_cards, hint, v)[0] };
      case M.SELECT_SUM: return { type: R.SELECT_SUM, indicies: cheapest(m, v) };
      default: return simple(m, v);
    }
  }
  function simple(m, v) {
    switch (m.type) {
      case M.SELECT_EFFECTYN: return { type: R.SELECT_EFFECTYN, yes: !negated(data, m, v) && worthIt(data, m.code, v, used) };
      // 30 is the engine's "A replay occurred, continue the attack?"
      case M.SELECT_YESNO: {
        if (Number(m.description) === 30) return { type: R.SELECT_YESNO, yes: goOn(v) };
        // Dust Tornado and Wild Tornado offer to Set a Spell or Trap from the hand.
        const sets = /^Set 1\b/.test(describe(data, m.description));
        return { type: R.SELECT_YESNO, yes: !sets || !setIsDoomed(data, v) && v.me.hand.some((c) => worthSetting(card(c))) };
      }
      case M.SELECT_OPTION: return { type: R.SELECT_OPTION, index: card({ code: v.source })?.name === "Enemy Controller" ? 0 : roll(m.options.length) };
      case M.SELECT_POSITION: {
        const d = data.cards[m.code], threat = Math.max(0, ...alive(v.opp.monsters).map(wall));
        // Defend with one that would be run over, or that can't get through anyway and is harder to beat that way.
        const order = d && !diesInDefense(d) && (runOver(d.atk, alive(v.opp.monsters)) || d.atk < threat && d.def > d.atk)
          ? [Pos.FACEUP_DEFENSE, Pos.FACEDOWN_DEFENSE, Pos.FACEUP_ATTACK] : [Pos.FACEUP_ATTACK, ...(d && diesInDefense(d) ? [Pos.FACEDOWN_DEFENSE, Pos.FACEUP_DEFENSE] : [Pos.FACEUP_DEFENSE, Pos.FACEDOWN_DEFENSE])];
        return { type: R.SELECT_POSITION, position: order.find((p) => m.positions & p) };
      }
      case M.ANNOUNCE_RACE: {
        const tribe = card({ code: v.source })?.role === "tribe" ? bestRace(data, v) : 0n;
        const options = bits(m.available), count = (r) => (r === tribe ? 100 : alive(v.opp.monsters).filter((c) => BigInt(card(c)?.race ?? 0) === r).length);
        return { type: R.ANNOUNCE_RACE, races: options.sort((a, b) => count(b) - count(a)).slice(0, m.count) };
      }
      case M.ANNOUNCE_CARD: return { type: R.ANNOUNCE_CARD, card: anyName(m) };
      default: return automatic(m);
    }
  }
  return async (m, context) => {
    const ctx = { ...context, view: recall(context.view) };
    if (ctx.retries) return m.type === M.ANNOUNCE_CARD ? { type: R.ANNOUNCE_CARD, card: anyName(m) } : decline(m) ?? fallback(m, rand);
    // In its own Main Phase, try the turn's lines out before taking the usual choice.
    // An attack is tried out too, since a card of theirs may turn the battle round.
    if (planner && m.type === M.SELECT_BATTLECMD && asked < PATIENCE) {
      const v = ctx.view;
      if (v.turn !== turn) { turn = v.turn; used = {}; asked = 0; }
      asked++;
      const plans = battle(m, v);
      if (!plans.length) return endBattle(m);
      return declare(m, await planner.attack(v, plans));
    }
    if (planner && m.type === M.SELECT_IDLECMD) {
      const before = { ...used }, usual = answer(m, ctx);
      // Drawing comes first whatever the look ahead would say: it can't tell what will be drawn.
      if (drewFirst) return usual;
      const planned = await planner.idle(m, ctx.view, { usual, used: { ...used }, asked, patience: PATIENCE });
      if (!planned) return usual;
      used = before; // the usual choice was not made after all
      if (planned.action === Idle.SELECT_ACTIVATE) { const c = m.activates[planned.index].code; used[c] = (used[c] ?? 0) + 1; }
      return planned;
    }
    return answer(m, ctx);
  };
}

export const bits = (mask) => [...Array(32).keys()].map((i) => 1n << BigInt(i)).filter((b) => BigInt(mask) & b);

// Cards whose values add up, taking the earliest in the list first. There can be dozens to choose from, far too many
// to try every set of them, so a branch that can't succeed is left and a dead end is remembered.
export function findSum(m) {
  const n = m.selects.length, most = Math.max(m.max, 5), exact = m.select_max === 0;
  const values = (c) => [c.amount & 0xffff, c.amount >>> 16].filter((v, i) => i === 0 || v);
  const rest = Array(n + 1).fill(0); // the most that the cards from here on could still add
  for (let i = n - 1; i >= 0; i--) rest[i] = rest[i + 1] + Math.max(...values(m.selects[i]));
  // Every [sum, smallest value] the chosen cards can make.
  const add = (totals, c) => [...new Map(totals.flatMap(([sum, min]) => values(c).map((v) => [`${sum + v},${Math.min(min, v)}`, [sum + v, Math.min(min, v)]]))).values()];
  const dead = new Set();
  const search = (start, picked, totals) => {
    if (picked.length && sumIsValid(m, picked)) return picked;
    const key = `${start} ${picked.length} ${totals.join(" ")}`;
    if (picked.length >= most || dead.has(key)) return null;
    // Too much already, and more cards only add to it; or too little, even with all the others.
    if (totals.every(([sum, min]) => (exact ? sum >= m.amount : sum - min >= m.amount)) || totals.every(([sum]) => sum + rest[start] < m.amount)) { dead.add(key); return null; }
    for (let i = start; i < n; i++) {
      const found = search(i + 1, [...picked, i], add(totals, m.selects[i]));
      if (found) return found;
    }
    dead.add(key);
    return null;
  };
  if (sumIsValid(m, [])) return [];
  return search(0, [], m.selects_must.reduce(add, [[0, Infinity]])) ?? [];
}

// Decisions with no meaningful choice in this format; used by the CPU and the interface.
export function automatic(m) {
  switch (m.type) {
    case M.SELECT_PLACE: case M.SELECT_DISFIELD: {
      const free = []; // a set bit in field_mask means the zone is NOT available
      for (const side of [0, 1]) for (const [location, shift, order] of [[Loc.MZONE, 0, [2, 1, 3, 0, 4]], [Loc.SZONE, 8, [2, 1, 3, 0, 4, 5]]])
        for (const sequence of order) if (!((m.field_mask >>> (side * 16 + shift + sequence)) & 1))
          free.push({ player: side ? 1 - m.player : m.player, location, sequence });
      if (m.type === M.SELECT_DISFIELD) free.sort((a, b) => (a.player === m.player) - (b.player === m.player));
      return { type: m.type === M.SELECT_PLACE ? R.SELECT_PLACE : R.SELECT_DISFIELD, places: free.slice(0, m.count) };
    }
    case M.SORT_CARD: case M.SORT_CHAIN: return { type: R.SORT_CARD, order: null };
    case M.ANNOUNCE_ATTRIB: return { type: R.ANNOUNCE_ATTRIB, attributes: bits(m.available).slice(0, m.count).map(Number) };
    case M.ANNOUNCE_NUMBER: return { type: R.ANNOUNCE_NUMBER, value: 0 };
    case M.ROCK_PAPER_SCISSORS: return { type: R.ROCK_PAPER_SCISSORS, value: 1 };
    case M.SELECT_COUNTER: {
      let left = m.count;
      return { type: R.SELECT_COUNTER, counters: m.cards.map((c) => { const n = Math.min(left, c.count); left -= n; return n; }) };
    }
    default: throw new Error(`Unsupported prompt: ${M[m.type]}`);
  }
}

// The place in the list of the effect that has to be used next, when that leaves the player nothing to decide, or null.
// Set Spells and Traps, and those in the hand, are listed with it but never have to be used: unless one of them answers
// what happened, or `askAlways`, they are passed over, as they are when nothing has to be used. Copies of one effect
// go in the order they come. Responses to the effect are asked about after it, as to any other.
export function dueEffect(m, data, askAlways = false) {
  if (!m.forced) return null;
  const spell = (c) => data.cards[c.code]?.type & (T.SPELL | T.TRAP) && (c.location & Loc.HAND || c.location & Loc.SZONE && isFaceDown(c.position));
  const due = m.selects.filter((c) => askAlways || m.spe_count || !spell(c)), [first] = due;
  const places = new Set(due.map((c) => `${c.controller}-${c.location}-${c.sequence}`));
  const same = first && places.size === due.length && due.every((c) => c.code === first.code && c.description === first.description);
  return same ? m.selects.indexOf(first) : null;
}

// If the engine turned an answer down, try random legal-looking ones.
function fallback(m, rand) {
  const take = (n, k) => [...Array(n).keys()].sort(() => rand() - 0.5).slice(0, k).sort((a, b) => a - b);
  const size = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  switch (m.type) {
    case M.SELECT_CARD: return { type: R.SELECT_CARD, indicies: take(m.selects.length, size(Math.max(1, m.min), m.max)) };
    case M.SELECT_TRIBUTE: return { type: R.SELECT_TRIBUTE, indicies: take(m.selects.length, size(m.min, m.max)) };
    case M.SELECT_SUM: return { type: R.SELECT_SUM, indicies: take(m.selects.length, size(1, m.selects.length)) };
    case M.SELECT_UNSELECT_CARD: return { type: R.SELECT_UNSELECT_CARD, index: size(0, m.select_cards.length - 1) };
    case M.SELECT_OPTION: return { type: R.SELECT_OPTION, index: size(0, m.options.length - 1) };
    case M.SELECT_POSITION: { const all = [Pos.FACEUP_ATTACK, Pos.FACEUP_DEFENSE, Pos.FACEDOWN_DEFENSE, Pos.FACEDOWN_ATTACK].filter((p) => m.positions & p); return { type: R.SELECT_POSITION, position: all[size(0, all.length - 1)] }; }
    case M.ANNOUNCE_RACE: return { type: R.ANNOUNCE_RACE, races: bits(m.available).sort(() => rand() - 0.5).slice(0, m.count) };
    default: return automatic(m);
  }
}
