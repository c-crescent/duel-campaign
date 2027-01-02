// Runs one duel under the rules of its cards' era. Knows nothing about the interface: it asks each
// player for decisions through `ask[p](question, context)`.
import createCore, {
  cardMatchesOpcode,
  OcgCardHintType, OcgDuelMode, OcgHintType, OcgLocation as Loc, OcgMessageType as M, OcgPosition as Pos,
  OcgProcessResult as Status, OcgQueryFlags as Q,
} from "ocgcore-wasm";

export { Loc, M, Pos };
export const isFaceDown = (position) => (position & Pos.FACEDOWN) !== 0;
export const cardKey = (c) => `${c.controller}-${c.location}-${c.sequence}`;

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function toEngineCard(r) {
  const packed = BigInt.asUintN(64, BigInt(r.setcode));
  return {
    code: r.id, alias: r.alias, type: r.type, level: r.level & 0xff, attribute: r.attribute, race: BigInt(r.race),
    setcodes: [0n, 16n, 32n, 48n].map((s) => Number((packed >> s) & 0xffffn)).filter(Boolean),
    attack: r.atk, defense: r.def, lscale: 0, rscale: 0, link_marker: 0,
  };
}

// The cards that may be named when an effect asks to declare one. Some effects ask for a monster, a Spell, a Type and so on.
export const declarable = (data, opcodes) => Object.values(data.cards).filter((c) => !(c.type & 0x4000) && cardMatchesOpcode(toEngineCard(c), opcodes));

// Prompt text: system strings, or a card's own numbered strings.
export function describe(data, desc) {
  const n = BigInt(desc ?? 0), code = Number(n >> 20n), i = Number(n & 0xfffffn);
  if (!n) return "";
  return (code ? data.cards[code]?.str[i] : data.system[i]) ?? "";
}

// SELECT_SUM: do the picked cards add up? A card can carry two values (e.g. counts as 2 tributes).
export function sumIsValid(m, picked) {
  const list = [...m.selects_must, ...picked.map((i) => m.selects[i])];
  const values = list.map((c) => [c.amount & 0xffff, c.amount >>> 16].filter((v, i) => i === 0 || v));
  let totals = [{ sum: 0, min: Infinity }];
  for (const vs of values) totals = totals.flatMap((t) => vs.map((v) => ({ sum: t.sum + v, min: Math.min(t.min, v) })));
  if (m.select_max === 0) return picked.length >= m.min && picked.length <= m.max && totals.some((t) => t.sum === m.amount);
  return totals.some((t) => t.sum >= m.amount && t.sum - t.min < m.amount);
}

// Cards that count the turns their effect has run, by code: the count it ends at, or 0 where there is no end. Their
// scripts report the count, and a view gives it as `turns` on the card. Spell Gear and Planet Pollutant Virus are left
// out, because their scripts only ever report 0.
export const TURN_COUNTS = {
  1149109: 2, // Deck Lockdown
  8279188: 3, // Depth Amulet
  11961740: 2, // Different Dimension Capsule
  12923641: 2, 504700018: 2, // Swords of Concealing Light
  13599884: 3, // Steel Scorpion
  21208154: 2, // The Wicked Avatar
  31476755: 2, // Dust Barrier
  35027493: 3, // Deck Devastation Virus
  38992735: 0, // Wave-Motion Cannon
  40240595: 0, 504700067: 0, // Cocoon of Evolution
  49587034: 4, // Lightforce Sword
  51670553: 2, // Soul Devouring Bamboo Sword
  54974237: 3, // Eradicator Epidemic Virus
  56043446: 3, // Viser Des
  57355219: 2, // Paradox Fusion
  57728570: 3, 511000823: 3, // Crush Card Virus
  58775978: 2, // Nightmare's Steelcage
  59593925: 2, // Resonant Destruction
  60627999: 2, // Sanguine Swamp
  63851864: 3, // Break! Draw!
  69954399: 2, // Ekibyo Drakmord
  72302403: 3, // Swords of Revealing Light
  75500286: 2, // Gold Sarcophagus
  77565204: 2, 511002997: 2, // Future Fusion
  79569173: 3, // Seismic Shockwave
  84808313: 3, // Big Evolution Pill
  86100785: 5, // Zone Eater
  87046457: 2, // Overdoom Line
  95308449: 20, // Final Countdown
};

// Some duels never end by themselves: neither side can win, or an effect keeps repeating. They end as a draw.
// A normal duel stays far below both numbers.
export const LIMITS = { turns: 200, stepsPerTurn: 10000 };

// A duel's record is its seed, decks and every answer given. With the same card data, that replays it exactly.
export const saveRecord = (record) => JSON.stringify(record, (_, v) => (typeof v === "bigint" ? { big: `${v}` } : v));
export const loadRecord = (text) => JSON.parse(text, (_, v) => (typeof v?.big === "string" ? BigInt(v.big) : v));
export function replayDuel({ data, record, onEvents }) {
  let next = 0;
  const ask = () => {
    if (next >= record.answers.length) duel.stop(); // the record was saved in the middle of the duel
    return record.answers[next++];
  };
  let duel;
  return createDuel({ ...record, data, ask: [ask, ask], onEvents }).then((d) => { duel = d; return d.run(); });
}

// A player who answers that they will respond may take it back until the last choice that goes with it: the cost and
// the targets of the card they chose. The engine can't undo a step, so the duel is started again from its seed, and
// every answer before that question is given again. `ask[human]` is told with `context.back` that it may return
// TAKE_BACK, and is then asked the first question again.
export const TAKE_BACK = "back";
// Once any of these has happened, the response is made, or something has been learnt that can't be unlearnt.
const SETTLED = new Set([M.CHAINED, M.CHAIN_SOLVING, M.CONFIRM_CARDS, M.CONFIRM_DECKTOP, M.DRAW, M.TOSS_COIN, M.TOSS_DICE, M.RANDOM_SELECTED, M.SHUFFLE_DECK, M.WIN]);
const responds = (m, answer) => (m.type === M.SELECT_CHAIN ? !m.forced && answer.index !== null
  : (m.type === M.SELECT_EFFECTYN || m.type === M.SELECT_YESNO) && answer.yes);

// Takes what createDuel does, and `human`: the player who may take a response back. `onStart(record)` is given the
// record before the first step, and `onTakeBack(n)` says that only the first n answers of it still count.
export async function runDuel({ human, ask, onEvents, onAnswer, onStart, onTakeBack, ...options }) {
  let past = [], seed = options.seed;
  for (;;) {
    let next = 0, mark = null, activated = false, solving = false, again = false, duel;
    let replaying = past.length > 0; // the page has already seen everything up to the question taken back
    const answer = async (p, m, context) => {
      if (next < past.length) return past[next++];
      replaying = false;
      if (p !== human) { mark = null; return ask[p](m, context); }
      const at = duel.record.answers.length, given = await ask[p](m, { ...context, back: mark !== null && activated });
      if (given === TAKE_BACK && mark !== null && activated) {
        past = duel.record.answers.slice(0, mark); again = true; duel.stop();
        onTakeBack?.(mark);
        return null;
      }
      if (mark === null && !solving && responds(m, given)) { mark = at; activated = false; }
      return given;
    };
    duel = await createDuel({ ...options, seed, ask: [0, 1].map((p) => (m, context) => answer(p, m, context)),
      onAnswer: (given) => { if (!replaying) onAnswer?.(given); },
      onEvents: async (events, view) => {
        for (const m of events) {
          if (m.type === M.CHAIN_SOLVING) solving = true;
          else if (m.type === M.CHAIN_SOLVED) solving = false;
          if (m.type === M.CHAINING) activated = true; // the card is played; what follows is its cost and targets
          if (SETTLED.has(m.type)) mark = null;
        }
        if (!replaying) await onEvents?.(events, view);
      } });
    seed = duel.record.seed;
    if (!past.length) onStart?.(duel.record);
    const result = await duel.run();
    if (!again) return result;
  }
}

// A second engine for trying moves out, apart from the one running the real duel. Loading the card scripts is most of the
// cost of starting a duel, so where the engine's memory can be reached, one loaded duel is copied and put back for each try.
export async function createSimulator(data) {
  const { core, memory } = await loadCore();
  return { core, data, memory, problems: [], key: "", handle: null, empty: null };
}

const FLAGS = Q.CODE | Q.POSITION | Q.ATTACK | Q.DEFENSE | Q.IS_PUBLIC | Q.COUNTERS | Q.STATUS;
const DISABLED = 0x1, ENABLED = 0x400; // of a card's status: its effects are negated, and its effects have started
let corePromise;

// Loads the engine, and gives its memory too. ocgcore-wasm 0.1.7 reads each counter on a card the wrong way round, as
// { count: type }, which also loses one of two types with the same count. So the two halves are swapped in the engine's
// answer before it is read, which makes it { type: count }. QUERY_LOCATION is that version's name for the function.
const QUERY_LOCATION = "G";
async function loadCore() {
  let memory = null;
  const core = await createCore({ sync: true, instantiateWasm(imports, done) {
    memory = Object.values(imports).flatMap((m) => Object.values(m)).find((x) => x instanceof WebAssembly.Memory) ?? null;
    const module = new WebAssembly.Module(this.wasmBinary), { exports } = new WebAssembly.Instance(module, imports);
    done({ exports: { ...exports, [QUERY_LOCATION]: (handle, size, query) => {
      const at = exports[QUERY_LOCATION](handle, size, query), bytes = new DataView(memory.buffer);
      swapCounters(bytes, at + 4, at + bytes.getUint32(size, true)); // the first four bytes are the length
      return at;
    } } }, module);
  } });
  return { core, memory };
}
// A card is a list of fields, each a 16-bit size, a 32-bit name and its value. An empty place is a size of 0.
function swapCounters(bytes, from, to) {
  for (let size; from < to; from += 2 + size) {
    size = bytes.getUint16(from, true);
    if (size < 8 || bytes.getUint32(from + 2, true) !== Q.COUNTERS) continue;
    const count = bytes.getUint32(from + 6, true);
    for (let i = 0, at = from + 10; i < count; i++, at += 4) {
      const both = bytes.getUint32(at, true);
      bytes.setUint32(at, (both << 16 | both >>> 16) >>> 0, true);
    }
  }
}

// Decks of Duel Monsters cards play by the 2005 rules. Any GX or 5D's card brings the 2008 ones, which have Synchros.
export const rulesFor = (data, decks) => (decks.some((d) => [...d.main, ...d.extra].some((id) => data.cards[id].era > 1)) ? "MODE_MR1" : "MODE_GOAT");

// Loads a duel with no cards in it yet.
function newDuel(core, data, { rules, rand, team, problems, flags = 0n }) {
  const handle = core.createDuel({
    flags: OcgDuelMode[rules] | flags, team1: team[0], team2: team[1],
    seed: [0, 0, 0, 0].map(() => BigInt(Math.floor(rand() * 2 ** 32)) + 1n),
    cardReader: (code) => {
      const record = data.cards[code] ?? data.refs[code];
      if (record) return toEngineCard(record);
      if (code) problems.push(`missing card ${code}`);
      return null;
    },
    scriptReader: (file) => data.scripts[file] ?? null, // Normal Monsters have no script, and some effects ask for one anyway
    errorHandler: (_type, text) => problems.push(text),
  });
  if (!handle) throw new Error("The duel engine could not start");
  for (const f of ["constant.lua", "utility.lua"]) core.loadScript(handle, f, data.scripts[f]);
  return handle;
}

// Only the part of the engine's memory in use is copied. What it takes later is beyond that, and is simply reused.
function copy(memory) {
  const all = new Uint32Array(memory.buffer);
  let end = all.length;
  while (end && !all[end - 1]) end--;
  return new Uint8Array(memory.buffer, 0, end * 4).slice();
}
const putBack = (memory, saved) => new Uint8Array(memory.buffer).set(saved);

// A duel to try moves in: both life totals, and cards where they are given, with nothing drawn. Player 0 moves first.
// A face-down card marked `known` is one that player 0 has seen.
// Returns a function that starts it afresh each time it is called. A simulator runs one such duel at a time.
// The duel stands in for a later turn, so player 0 may attack in it, which nobody may on a real first turn.
export function simulation(simulator, { rules, lp, cards }) {
  const { core, data, memory, problems } = simulator;
  const team = lp.map((startingLP) => ({ startingLP, startingDrawCount: 0, drawCountPerTurn: 0 }));
  const load = () => newDuel(core, data, { rules, rand: rng(1), team, problems, flags: OcgDuelMode.ATTACK_FIRST_TURN });
  const fill = (handle) => cards.forEach((c) => core.duelNewCard(handle, { team: c.controller, controller: c.controller, duelist: 0, code: c.code, location: c.location, sequence: c.sequence, position: c.position }));
  const known = cards.filter((c) => c.known).map((c) => [cardKey(c), 1]);
  let ready = null; // the duel with its cards, so that only the first trial pays for loading their scripts
  if (memory) {
    const key = `${rules} ${lp}`;
    if (simulator.key) putBack(memory, simulator.empty);
    if (simulator.key !== key) {
      if (simulator.key) core.destroyDuel(simulator.handle);
      simulator.key = "";
      simulator.handle = load();
      simulator.empty = copy(memory);
      simulator.key = key;
    }
    fill(simulator.handle);
    ready = copy(memory);
  }
  return async (ask, onEvents) => {
    problems.length = 0;
    let handle = simulator.handle;
    if (ready) putBack(memory, ready);
    else fill((handle = load()));
    const duel = await createDuel({ data, ask, onEvents, rules, limits: { turns: 1, stepsPerTurn: 300 },
      board: { core, lp, handle, problems, known, keep: Boolean(ready) } });
    // Adds to the ATK and DEF of face-up monsters, for what a card left out of this duel gives them. For use while a
    // question is pending. `changes`: { controller, sequence, atk, def }.
    duel.adjust = (changes) => core.loadScript(handle, "adjust.lua", changes.map(({ controller, sequence, atk, def }) => `do
      local c=Duel.GetFieldCard(${controller},LOCATION_MZONE,${sequence})
      for code,value in pairs({[EFFECT_UPDATE_ATTACK]=${atk},[EFFECT_UPDATE_DEFENSE]=${def}}) do
        local e=Effect.CreateEffect(c)
        e:SetType(EFFECT_TYPE_SINGLE)
        e:SetProperty(EFFECT_FLAG_CANNOT_DISABLE+EFFECT_FLAG_SINGLE_RANGE)
        e:SetRange(LOCATION_MZONE)
        e:SetCode(code)
        e:SetValue(value)
        e:SetReset(RESET_EVENT+RESETS_STANDARD)
        c:RegisterEffect(e)
      end
    end`).join("\n"));
    return duel;
  };
}

// `rules`: MODE_GOAT (2005), MODE_MR1 (2008, adds Synchros) or MODE_MR2 (2011). Left out, the decks decide.
// `setup` puts cards on the table before the first turn, for tests: { team, code, location, sequence, position }.
// The result's `winner` is 0, 1, 2 for a draw, or null if the duel broke off. `stopped` names the limit that ended it.
export async function createDuel({ data, decks, ask, onEvents, onAnswer, seed = Date.now(), rules = rulesFor(data, decks), limits = LIMITS, setup = [], board }) {
  const core = board?.core ?? (await (corePromise ??= loadCore())).core;
  const rand = rng(seed), problems = board?.problems ?? [], record = { seed, rules, limits, decks, setup, answers: [] };
  const team = { startingLP: 8000, startingDrawCount: 5, drawCountPerTurn: 1 };
  const handle = board?.handle ?? newDuel(core, data, { rules, rand, team: [team, team], problems });
  const put = (code, controller, location, sequence, position) =>
    core.duelNewCard(handle, { team: controller, controller, duelist: 0, code, location, sequence, position });
  decks?.forEach((deck, t) => {
    shuffle(deck.main, rand).forEach((c) => put(c, t, Loc.DECK, 2, Pos.FACEDOWN_DEFENSE)); // the engine does not shuffle opening decks
    deck.extra.forEach((c) => put(c, t, Loc.EXTRA, 2, Pos.FACEDOWN_DEFENSE));
  });
  for (const c of setup) core.duelNewCard(handle, { duelist: 0, controller: c.team, ...c });

  // `source` is the card whose effect is being used, if any. `resolved` lists the effects that have gone through this
  // turn, as { code, player }, for those that last although the card has left the field. The view adds `pending`: those
  // in the chain that are still to happen, in the same form.
  const state = { rules, lp: [...(board?.lp ?? [8000, 8000])], turn: 0, turnPlayer: 0, phase: 0, lastActor: -1, source: 0, resolved: [], battle: null }, chain = [];
  // Monsters that are face-down but not a secret, because they were seen before they were turned or Set: by place, a
  // bit for each player who knows them.
  const known = new Map(board?.known);
  const counted = new Map(); // by place, the turns last reported by the card there
  let stopped = false, solving = 0; // the chain link being resolved, from 1, or 0 when none is

  // What player p is allowed to know. Hidden cards carry no code.
  function view(p) {
    const list = (who, location) => core.duelQueryLocation(handle, { flags: FLAGS, controller: who, location })
      .map((c, sequence) => {
        if (!c?.code) return null;
        const place = { controller: who, location, sequence, position: c.position };
        const onField = location === Loc.MZONE || location === Loc.SZONE;
        const secret = who !== p && (location === Loc.HAND ? !c.isPublic : onField && isFaceDown(c.position));
        // `known`: what a hidden monster is, for a player who has seen it.
        if (secret) return { ...place, hidden: true, ...(known.get(cardKey(place)) & (1 << p) ? { known: { code: c.code, atk: c.attack, def: c.defense } } : {}) };
        // `disabled`: its effects are negated. `active`: it is face-up on the field and its effects apply.
        const disabled = onField && (c.status & DISABLED) !== 0;
        const active = onField && !disabled && !isFaceDown(c.position) && (c.status & ENABLED) !== 0;
        const count = counted.get(cardKey(place)), total = TURN_COUNTS[c.code];
        // Nothing is shown once the count is reached: the effect is over.
        const turns = count !== undefined && total !== undefined && (total ? count < total : count > 0) ? { turns: { count, total } } : {};
        return { ...place, code: c.code, atk: c.attack, def: c.defense, counters: c.counters, disabled, active, ...turns };
      });
    const side = (who) => ({
      lp: state.lp[who], hand: list(who, Loc.HAND), monsters: list(who, Loc.MZONE).slice(0, 5),
      spells: list(who, Loc.SZONE).slice(0, 6), grave: list(who, Loc.GRAVE), banished: list(who, Loc.REMOVED),
      deck: core.duelQueryCount(handle, who, Loc.DECK),
      // A player knows which cards are left in their own deck, but not their order.
      deckList: who === p ? list(who, Loc.DECK).flatMap((c) => (c ? [c.code] : [])).sort((a, b) => a - b) : [],
      extra: who === p ? list(who, Loc.EXTRA) : [], extraCount: core.duelQueryCount(handle, who, Loc.EXTRA),
    });
    const pending = chain.slice(0, solving ? solving - 1 : chain.length).filter((c) => !c.negated).map(({ code, player }) => ({ code, player }));
    return { ...state, pending, player: p, me: side(p), opp: side(1 - p) };
  }

  const BOTH = 3;
  // Keeps `known` up to date. What it says of a monster that is face-up doesn't matter.
  function remember(m) {
    const put = (c, who) => { if (c.location === Loc.MZONE && who && isFaceDown(c.position)) known.set(cardKey(c), who); else known.delete(cardKey(c)); };
    // Who knows a card that is about to go somewhere else.
    const knew = (c) => (c.location === Loc.HAND || c.location === Loc.DECK || c.location === Loc.EXTRA ? 0 : isFaceDown(c.position) ? known.get(cardKey(c)) ?? 0 : BOTH);
    switch (m.type) {
      case M.POS_CHANGE: if (!isFaceDown(m.prev_position)) put(m, BOTH); break;
      case M.MOVE: { const who = knew(m.from); known.delete(cardKey(m.from)); put(m.to, who); break; }
      case M.SWAP: { const [a, b] = [knew(m.card1), knew(m.card2)]; put({ ...m.card1, position: m.card2.position }, b); put({ ...m.card2, position: m.card1.position }, a); break; }
      case M.SHUFFLE_SET_CARD: for (const c of m.cards) for (const at of [c.from, c.to]) known.delete(cardKey(at)); break; // nobody can tell which is which
      case M.CONFIRM_CARDS: for (const c of m.cards) if (c.location === Loc.MZONE) known.set(cardKey(c), (known.get(cardKey(c)) ?? 0) | (1 << m.player)); break;
    }
  }

  // Keeps each turn count with its card. A card that leaves the field, or arrives there, starts without one.
  function follow(m) {
    const onField = (c) => c.location === Loc.MZONE || c.location === Loc.SZONE;
    const take = (c) => { const key = cardKey(c), count = counted.get(key); counted.delete(key); return count; };
    const put = (c, count) => { if (count === undefined) counted.delete(cardKey(c)); else counted.set(cardKey(c), count); };
    switch (m.type) {
      case M.CARD_HINT: if (m.card_hint === OcgCardHintType.TURN) put(m, Number(m.description)); break;
      case M.MOVE: {
        const { from, to } = m, count = take(from);
        // The cards after one that leaves a hand or a pile each move down a place.
        if (from.location === Loc.HAND || from.location === Loc.GRAVE || from.location === Loc.REMOVED) {
          for (let i = from.sequence + 1; i <= 200; i++) { const n = take({ ...from, sequence: i }); if (n !== undefined) put({ ...from, sequence: i - 1 }, n); }
        }
        put(to, onField(from) && onField(to) ? count : undefined);
        break;
      }
      case M.SWAP: { const [a, b] = [take(m.card1), take(m.card2)]; put(m.card1, b); put(m.card2, a); break; }
    }
  }

  function track(m) {
    remember(m);
    follow(m);
    const lp = (p, v) => { state.lp[p] = Math.max(0, v); };
    switch (m.type) {
      case M.NEW_TURN: state.turn++; state.turnPlayer = m.player; state.lastActor = -1; state.resolved = []; state.battle = null; break;
      case M.NEW_PHASE: state.phase = m.phase; state.lastActor = -1; state.battle = null; break;
      case M.DAMAGE: case M.PAY_LPCOST: lp(m.player, state.lp[m.player] - m.amount); break;
      case M.RECOVER: lp(m.player, state.lp[m.player] + m.amount); break;
      case M.LPUPDATE: lp(m.player, m.lp); break;
      case M.SUMMONING: case M.SPSUMMONING: case M.FLIPSUMMONING: state.lastActor = m.controller; break;
      case M.CHAINING: state.lastActor = m.triggering_controller; state.source = m.code; chain.push({ code: m.code, player: m.triggering_controller }); break;
      case M.CHAIN_SOLVING: solving = m.chain_size; state.source = chain[m.chain_size - 1]?.code ?? 0; break;
      case M.CHAIN_NEGATED: case M.CHAIN_DISABLED: if (chain[m.chain_size - 1]) chain[m.chain_size - 1].negated = true; break;
      case M.CHAIN_SOLVED: { const c = chain[m.chain_size - 1]; if (c && !c.negated) state.resolved = [...state.resolved, { code: c.code, player: c.player }]; break; }
      case M.CHAIN_END: chain.length = 0; solving = 0; state.source = 0; break;
      // The attack going on: where the attacker is, and its target, null for a direct attack.
      case M.ATTACK: state.lastActor = m.card.controller; state.battle = { attacker: m.card, target: m.target ?? null }; break;
      case M.DAMAGE_STEP_END: case M.ATTACK_DISABLED: state.battle = null; break;
    }
  }

  async function run() {
    let question = null, hint = "", retries = 0, turn = 0, steps = 0;
    const result = (winner, stopped) => ({ winner, stopped, turns: state.turn, lp: state.lp, problems, record });
    core.startDuel(handle);
    try {
      while (!stopped) {
        if (turn !== state.turn) { turn = state.turn; steps = 0; }
        if (turn > limits.turns) return result(2, "turns");
        if (++steps > limits.stepsPerTurn) return result(2, "steps");
        const status = core.duelProcess(handle);
        const events = [];
        let winner = null, rejected = false;
        for (const m of core.duelGetMessage(handle)) {
          if (!m) continue;
          if (m.type === M.RETRY) { rejected = true; continue; }
          if (m.type === M.HINT) {
            if (m.hint_type === OcgHintType.SELECTMSG) hint = describe(data, m.hint);
            else events.push(m);
            continue;
          }
          track(m);
          events.push(m);
          if (m.type === M.WIN) winner = m.player;
        }
        if (events.length) await onEvents?.(events, view);
        if (stopped) break;
        if (winner !== null) return result(winner);
        if (status === Status.END) break;
        if (status !== Status.WAITING) continue;
        if (!rejected) { question = events.at(-1); retries = 0; }
        else if (++retries > 30) throw new Error(`No valid answer for ${M[question.type]}`);
        const answer = await ask[question.player](question, { hint, view: view(question.player), retries });
        if (stopped) break;
        if (!board) record.answers.push(answer);
        onAnswer?.(answer);
        core.duelSetResponse(handle, answer);
        if (!rejected) hint = "";
      }
      return result(null);
    } catch (e) {
      if (!board) corePromise = null; // a crash leaves the engine's memory damaged, so the next duel starts a fresh one
      throw e;
    } finally {
      if (!board?.keep) core.destroyDuel(handle);
    }
  }
  // Only call stop() while a question or event is pending; run() then cleans up when that settles.
  return { run, view, record, stop: () => { stopped = true; } };
}
