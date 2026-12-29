// The CPU player. It only sees what `context.view` shows it, so it never peeks at your cards.
import { OcgResponseType as R, SelectBattleCMDAction as Battle, SelectIdleCMDAction as Idle } from "ocgcore-wasm";
import { Loc, M, Pos, isFaceDown, sumIsValid } from "./engine.js";

const T = { MONSTER: 1, SPELL: 2, TRAP: 4, EFFECT: 0x20, QUICK: 0x10000, EQUIP: 0x40000, FIELD: 0x80000, FLIP: 0x200000 };
const names = (s) => new Set(s.split("|"));
const DRAW = names("Pot of Greed|Graceful Charity|Upstart Goblin|Delinquent Duo|Confiscation|The Forceful Sentry");
const REMOVE_BACKROW = names("Mystical Space Typhoon|Dust Tornado|De-Spell|Remove Trap");
const REMOVE_MONSTER = names("Raigeki|Fissure|Tribute to The Doomed|Change of Heart|Snatch Steal|Nobleman of Crossout|Swords of Revealing Light");
const REVIVE = names("Monster Reborn|Premature Burial|Call of the Haunted");
const LAST_RESORT = names("Cannon Soldier|Catapult Turtle|Final Destiny|Card Destruction|Share the Pain|Cold Wave|Soul Release|Shield & Sword");
const BATTLE_TRAPS = names("Waboku|Reinforcements|Castle Walls");
const HARMFUL = /destroy|banish|control|target\(s\)|to the GY|return to the hand|change its battle/i;

const PATIENCE = 120; // questions in one turn before the CPU stops starting anything new

export function makeBot(data, skill, rand) {
  const card = (c) => (c?.code ? data.cards[c.code] : null);
  const roll = (n) => Math.floor(rand() * n);
  const best = (list, score) => list.reduce((a, b) => (score(b) > score(a) ? b : a));
  const alive = (zone) => zone.filter(Boolean);
  const inAttack = (c) => (c.position & Pos.ATTACK) !== 0;
  // Cards are declared by their original passcode.
  const all = Object.values(data.cards), anyName = () => { const c = all[roll(all.length)]; return c.alias || c.id; };
  let turn = -1, used = {}, attacker = null, asked = 0;

  // What a monster threatens us with / how hard it is to beat.
  const wall = (c) => (c.hidden ? 1400 : inAttack(c) ? c.atk : c.def);
  const worth = (c) => { const d = card(c); return !d ? 1000 : d.type & T.MONSTER ? Math.max(c.atk ?? d.atk, 0) + (d.type & T.EFFECT ? 300 : 0) : 1500; };

  function idle(m, v) {
    const mine = alive(v.me.monsters), theirs = alive(v.opp.monsters);
    const threat = Math.max(0, ...theirs.map(wall));
    const back = alive(v.opp.spells).length, myBack = alive(v.me.spells).length;
    const options = [];
    const add = (action, index, score) => { if (score > 0) options.push({ action, index, score }); };

    m.summons.forEach((c, i) => {
      const d = card(c), tributes = d.level >= 7 ? 2 : d.level >= 5 ? 1 : 0;
      if (tributes) {
        const cost = mine.map((x) => x.atk ?? 0).sort((a, b) => a - b).slice(0, tributes).reduce((a, b) => Math.max(a, b), 0);
        if (d.atk > cost + 200 && (d.atk > threat || cost < threat)) add(Idle.SELECT_SUMMON, i, 60 + d.atk / 100);
      } else if (!(d.type & T.FLIP) && d.atk >= 1000 && (d.atk > threat || !theirs.length)) add(Idle.SELECT_SUMMON, i, 45 + d.atk / 100);
      else if (!(d.type & T.FLIP)) add(Idle.SELECT_SUMMON, i, 3);
    });
    m.monster_sets.forEach((c, i) => {
      const d = card(c);
      if (d.level < 5) add(Idle.SELECT_MONSTER_SET, i, d.type & T.FLIP ? 52 : 25 + d.def / 100);
    });
    m.special_summons.forEach((c, i) => add(Idle.SELECT_SPECIAL_SUMMON, i, 70));
    m.activates.forEach((c, i) => {
      const d = card(c), n = d.name;
      if ((used[c.code] ?? 0) >= (d.type & T.MONSTER ? 1 : 2)) return;
      let s = 45;
      if (DRAW.has(n)) s = 95;
      else if (n === "Heavy Storm" || n === "Giant Trunade") s = back > myBack ? 85 : 0;
      else if (REMOVE_BACKROW.has(n)) s = back ? 80 : 0;
      else if (n === "Dark Hole") s = theirs.length > mine.length ? 80 : 0;
      else if (REMOVE_MONSTER.has(n)) s = theirs.length ? 75 : 0;
      else if (REVIVE.has(n)) s = 72;
      else if (LAST_RESORT.has(n)) s = v.opp.lp <= 1000 ? 90 : 0;
      else if (BATTLE_TRAPS.has(n)) s = 0;
      else if (d.type & T.FIELD) s = v.me.spells[5]?.code === c.code ? 0 : 65;
      else if (d.type & T.EQUIP) s = mine.some((x) => !isFaceDown(x.position)) ? 40 : 0;
      add(Idle.SELECT_ACTIVATE, i, s);
    });
    m.pos_changes.forEach((c, i) => {
      const me = v.me.monsters[c.sequence], d = card(me);
      if (!d) return;
      if (inAttack(me)) { if (me.atk < threat && me.def > me.atk) add(Idle.SELECT_POS_CHANGE, i, 20); }
      else if (d.type & T.FLIP && isFaceDown(me.position)) add(Idle.SELECT_POS_CHANGE, i, 44);
      else if (d.atk > threat && d.atk >= 1000) add(Idle.SELECT_POS_CHANGE, i, 43);
    });
    if (myBack < 4) m.spell_sets.forEach((c, i) => { if (card(c).type & T.TRAP) add(Idle.SELECT_SPELL_SET, i, 30); });

    let pick = null;
    if (options.length) {
      pick = best(options, (o) => o.score);
      if (rand() > 0.65 + 0.35 * skill) pick = rand() < 0.5 ? options[roll(options.length)] : null; // a careless move
    }
    if (pick) {
      if (pick.action === Idle.SELECT_ACTIVATE) { const c = m.activates[pick.index].code; used[c] = (used[c] ?? 0) + 1; }
      return { type: R.SELECT_IDLECMD, action: pick.action, index: pick.index };
    }
    const canFight = mine.some((c) => !isFaceDown(c.position) && inAttack(c) && (!theirs.length || theirs.some((t) => c.atk > wall(t))));
    if (m.to_bp && (canFight || !m.to_ep)) return { type: R.SELECT_IDLECMD, action: Idle.TO_BP, index: null };
    return { type: R.SELECT_IDLECMD, action: Idle.TO_EP, index: null };
  }

  function battle(m, v) {
    const theirs = alive(v.opp.monsters);
    const plans = m.attacks.map((c, index) => {
      const atk = v.me.monsters[c.sequence]?.atk ?? 0;
      const beats = theirs.some((t) => atk > wall(t));
      return { index, atk, seq: c.sequence, ok: atk > 0 && (!theirs.length || c.can_direct || beats) };
    }).filter((p) => p.ok || rand() > 0.9 + 0.1 * skill);
    if (plans.length) {
      const p = best(plans, (x) => -x.atk); // smallest monster that gets the job done
      attacker = p.atk;
      return { type: R.SELECT_BATTLECMD, action: Battle.SELECT_BATTLE, index: p.index };
    }
    return endBattle(m);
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
    const good = m.selects.map((c, index) => ({ c, index, d: card(c) })).filter(({ c, d }) => {
      if (!d || m.forced) return true;
      if (d.type & T.MONSTER) return !LAST_RESORT.has(d.name);          // our own trigger effects
      if (v.lastActor !== 1 - v.player) return false;                    // don't answer ourselves
      if (BATTLE_TRAPS.has(d.name)) return v.turnPlayer !== v.player && v.phase >= 8 && v.phase <= 128;
      if (d.name === "Mystical Space Typhoon" || d.name === "Dust Tornado") return alive(v.opp.spells).length > 0;
      return (used[c.code] ?? 0) < 2;
    });
    if (!good.length || (!m.forced && rand() > 0.6 + 0.4 * skill)) return m.forced ? { ...pass, index: 0 } : pass;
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
      if (/attack target/i.test(hint)) return attacker > wall(n) ? 5000 + (inAttack(n) ? attacker - wall(n) : 100) : -wall(n);
      if (/discard|Tribute|Material/i.test(hint)) return -w;
      if (/Special Summon|add to your hand|equip/i.test(hint)) return mine ? w + 1 : w;
      if (HARMFUL.test(hint) || c.location & (Loc.MZONE | Loc.SZONE)) return mine ? -w : 5000 + w;
      return w;
    };
    return selects.map((c, i) => ({ i, s: score(c) })).sort((a, b) => b.s - a.s).map((x) => x.i);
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
      case M.SELECT_BATTLECMD: return battle(m, v);
      case M.SELECT_CHAIN: return chain(m, v);
      case M.SELECT_CARD: return { type: R.SELECT_CARD, indicies: top(Math.max(m.min, 1)) };
      case M.SELECT_TRIBUTE: return { type: R.SELECT_TRIBUTE, indicies: ranked(m.selects, "Tribute", v).slice(0, m.min) };
      case M.SELECT_UNSELECT_CARD:
        // Finishing before anything is chosen would cancel, for example the cost of an attack we just declared.
        return { type: R.SELECT_UNSELECT_CARD, index: !m.select_cards.length || (m.can_finish && m.unselect_cards.length) ? null : ranked(m.select_cards, hint, v)[0] };
      case M.SELECT_SUM: return { type: R.SELECT_SUM, indicies: findSum(m) };
      default: return simple(m, v);
    }
  }
  function simple(m, v) {
    switch (m.type) {
      case M.SELECT_EFFECTYN: return { type: R.SELECT_EFFECTYN, yes: true };
      case M.SELECT_YESNO: return { type: R.SELECT_YESNO, yes: true };
      case M.SELECT_OPTION: return { type: R.SELECT_OPTION, index: roll(m.options.length) };
      case M.SELECT_POSITION: {
        const d = data.cards[m.code], threat = Math.max(0, ...alive(v.opp.monsters).map(wall));
        const order = d && d.atk < threat && d.def > d.atk
          ? [Pos.FACEUP_DEFENSE, Pos.FACEDOWN_DEFENSE, Pos.FACEUP_ATTACK] : [Pos.FACEUP_ATTACK, Pos.FACEUP_DEFENSE, Pos.FACEDOWN_DEFENSE];
        return { type: R.SELECT_POSITION, position: order.find((p) => m.positions & p) };
      }
      case M.ANNOUNCE_RACE: {
        const options = bits(m.available), count = (r) => alive(v.opp.monsters).filter((c) => BigInt(card(c)?.race ?? 0) === r).length;
        return { type: R.ANNOUNCE_RACE, races: options.sort((a, b) => count(b) - count(a)).slice(0, m.count) };
      }
      case M.ANNOUNCE_CARD: return { type: R.ANNOUNCE_CARD, card: anyName() };
      default: return automatic(m);
    }
  }
  return async (m, ctx) => {
    if (ctx.retries) return m.type === M.ANNOUNCE_CARD ? { type: R.ANNOUNCE_CARD, card: anyName() } : decline(m) ?? fallback(m, rand);
    return answer(m, ctx);
  };
}

export const bits = (mask) => [...Array(32).keys()].map((i) => 1n << BigInt(i)).filter((b) => BigInt(mask) & b);

export function findSum(m) {
  const n = m.selects.length;
  let found = sumIsValid(m, []) ? [] : null;
  const search = (start, picked) => {
    if (found || picked.length > Math.max(m.max, 5)) return;
    if (picked.length && sumIsValid(m, picked)) { found = picked; return; }
    for (let i = start; i < n; i++) search(i + 1, [...picked, i]);
  };
  if (!found) search(0, []);
  return found ?? [];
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
