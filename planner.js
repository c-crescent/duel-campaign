// The CPU's look ahead. In its Main Phase it tries lines of play in trial duels, built only from what `context.view`
// shows it, and takes the first move of a line that ends the turn clearly better off than its usual choices would.
// Their hidden cards are stood in for by cards that do nothing, and its own deck is in no particular order.
import { OcgResponseType as R, SelectIdleCMDAction as Idle } from "ocgcore-wasm";
import { Loc, M, Pos, createSimulator, isFaceDown, simulation } from "./engine.js";
import { makeBot } from "./bot.js";

const EQUIP = 0x40000, MONSTER = 1;
const LOOK = { nodes: 70, width: 6, depth: 6, questions: 80 }; // trial duels per decision, lines kept at each step, moves in a line
const MARGIN = 500; // how much better than the usual line another must end, to be worth leaving it
const KINDS = [["summons", Idle.SELECT_SUMMON], ["special_summons", Idle.SELECT_SPECIAL_SUMMON], ["activates", Idle.SELECT_ACTIVATE], ["monster_sets", Idle.SELECT_MONSTER_SET]];

const alive = (zone) => zone.filter(Boolean);

// One simulator serves every CPU player on this thread, one search at a time.
let shared = null, queue = Promise.resolve();
function alone(data, work) {
  const run = queue.then(async () => {
    if (shared?.data !== data) shared = await createSimulator(data);
    try { return await work(shared); }
    catch (e) { shared = null; throw e; } // a crash leaves the engine's memory damaged
  });
  queue = run.catch(() => {});
  return run;
}

// The moves a line may be made of, named so they can be found again in another trial duel.
function moves(m) {
  return KINDS.flatMap(([list, action]) => m[list].map((c, index) => ({ action, index, code: c.code, key: `${action}:${c.code}:${c.location}:${c.description ?? ""}` })));
}
const find = (m, key) => moves(m).find((x) => x.key === key);
const command = (action, index = null) => ({ type: R.SELECT_IDLECMD, action, index });

// Stand-ins for cards the CPU can't see: a modest Normal Monster and a Normal Spell.
function standIns(data) {
  const all = Object.values(data.cards);
  const monster = all.find((c) => c.type === 0x11 && c.level === 4 && c.def >= 1300 && c.def <= 1500 && c.atk <= 1300);
  const spell = all.find((c) => c.type === 2 && !c.alias);
  return { monster: monster.id, spell: spell.id };
}

// The cards of the duel as the CPU sees it, itself as player 0.
function board(data, v, dummy) {
  const cards = [];
  const put = (code, controller, location, sequence = 0, position = Pos.FACEDOWN_DEFENSE) => cards.push({ code, controller, location, sequence, position });
  [v.me, v.opp].forEach((side, p) => {
    side.monsters.forEach((c, i) => { if (c) put(c.code ?? dummy.monster, p, Loc.MZONE, i, c.position); });
    // An Equip Card put down by itself would only be destroyed, so it is left out.
    side.spells.forEach((c, i) => { if (c && !(c.code && !isFaceDown(c.position) && data.cards[c.code].type & EQUIP)) put(c.code ?? dummy.spell, p, Loc.SZONE, i, c.position); });
    for (const c of alive(side.hand)) put(c.code ?? dummy.monster, p, Loc.HAND, 0, Pos.FACEDOWN);
    for (const c of alive(side.grave)) put(c.code, p, Loc.GRAVE, 0, Pos.FACEUP_ATTACK);
    for (const c of alive(side.banished)) if (c.code) put(c.code, p, Loc.REMOVED, 0, Pos.FACEUP_ATTACK);
  });
  for (const code of v.me.deckList) put(code, 0, Loc.DECK);
  for (const c of alive(v.me.extra)) put(c.code, 0, Loc.EXTRA);
  for (let i = 0; i < v.opp.deck; i++) put(dummy.monster, 1, Loc.DECK);
  return cards;
}

// How good it is for the CPU to have the turn end like this, on about the scale of a monster's ATK.
export function judge(v, before) {
  const mine = alive(v.me.monsters), theirs = alive(v.opp.monsters);
  const value = (c) => 500 + (c.hidden ? 1400 : Math.max(c.atk, 0.8 * c.def)) * 0.5;
  const strongest = (list) => Math.max(0, ...list.map((c) => (c.hidden ? 1400 : c.atk)));
  const threat = strongest(theirs);
  let score = mine.reduce((a, c) => a + value(c), 0) - theirs.reduce((a, c) => a + value(c), 0) + 0.5 * (strongest(mine) - threat);
  // A monster left in Attack Position under a stronger one is likely to cost life points next turn.
  for (const c of mine) if (!isFaceDown(c.position) && c.position & Pos.ATTACK && c.atk < threat) score -= 0.3 * (threat - c.atk);
  score += 600 * alive(v.me.hand).length + 450 * alive(v.me.spells).length - 600 * alive(v.opp.spells).length - 150 * alive(v.opp.hand).length;
  return score + 0.2 * (before.opp.lp - v.opp.lp) - 0.15 * (before.me.lp - v.me.lp);
}

export function makePlanner(data, onError) {
  let dummy = null, turn = -1, summoned = false, broken = false;

  // Makes the moves of `path`, then, with `usual`, carries on as the CPU would without looking ahead. Either way the
  // turn is then played out, battle and all, so that what only lasts until the End Phase is not counted.
  async function attempt(start, path, { usual, before, used }) {
    const bot = makeBot(data, () => 0.5, { plan: false }), made = [];
    let duel = null, at = null, end = null, next = [], asked = 0, step = 0, failed = false;
    const stop = () => { failed = true; duel.stop(); return command(Idle.TO_EP); };
    const answer = async (m, ctx) => {
      if (m.player !== 0) { // their turn to answer: they pass
        if (m.type === M.SELECT_CHAIN && !m.forced) return { type: R.SELECT_CHAIN, index: null };
        return bot(m, ctx);
      }
      if (++asked > LOOK.questions || ctx.retries > 3) return stop();
      if (m.type !== M.SELECT_IDLECMD) return bot(m, ctx);
      const over = () => command(m.to_bp && !at.fought ? Idle.TO_BP : Idle.TO_EP);
      if (at) { at.fought = true; return command(Idle.TO_EP); } // back from the Battle Phase
      // Moves already spent in the real turn stay spent.
      const open = { ...m, summons: summoned ? [] : m.summons, monster_sets: summoned ? [] : m.monster_sets,
        activates: m.activates.filter((c) => (used[c.code] ?? 0) < (data.cards[c.code].type & MONSTER ? 1 : 2)) };
      let chosen = null;
      if (step < path.length) {
        chosen = find(m, path[step++]);
        if (!chosen) return stop();
      } else if (usual) {
        const a = await bot(open, ctx);
        if (a.action !== Idle.TO_BP && a.action !== Idle.TO_EP) {
          chosen = KINDS.map(([, action]) => (a.action === action ? moves(m).find((x) => x.action === action && x.index === a.index) : null)).find(Boolean)
            ?? { action: a.action, index: a.index, key: `${a.action}:${a.index}` };
        }
      }
      if (!chosen) {
        at = { view: ctx.view };
        next = moves(open);
        return over();
      }
      made.push(chosen.key);
      return command(chosen.action, chosen.index);
    };
    duel = await start([answer, answer], (events, view) => { if (!end && events.some((e) => e.type === M.NEW_TURN && e.player === 1)) end = view(0); });
    const result = await duel.run();
    if (result.winner === 0) return { score: 1e6, next, made, view: at?.view ?? before };
    if (failed || result.winner === 1 || !at || !end) return null;
    return { score: judge(end, before), next, made, view: at.view };
  }

  const signature = (v) => [v.me, v.opp].map((s) => [s.lp, ...[s.hand, s.monsters, s.spells, s.grave, s.banished].map((z) => alive(z).map((c) => `${c.code}.${c.position}`).sort().join())].join(";")).join("/");

  async function search(simulator, m, v, { used }) {
    const root = moves(m).filter((x) => !(summoned && (x.action === Idle.SELECT_SUMMON || x.action === Idle.SELECT_MONSTER_SET))
      && !(x.action === Idle.SELECT_ACTIVATE && (used[x.code] ?? 0) >= (data.cards[x.code].type & MONSTER ? 1 : 2)));
    // Nothing to put together: the usual choice is enough.
    if (!root.length || (root.length === 1 && !m.special_summons.length && !m.activates.length)) return null;
    dummy ??= standIns(data);
    const start = simulation(simulator, { rules: v.rules, lp: [v.me.lp, v.opp.lp], cards: board(data, v, dummy) });
        const base = await attempt(start, [], { usual: true, before: v, used });
    const still = await attempt(start, [], { before: v, used });
    if (!base || !still) return null;

    let best = null, nodes = 2, lines = [{ path: [], next: root }];
    const seen = new Set([signature(still.view)]);
    for (let depth = 0; depth < LOOK.depth && lines.length && nodes < LOOK.nodes; depth++) {
      const found = [];
      // Every line kept gets its turn to try a move, so one with many moves can't use up the whole allowance.
      const queues = lines.map((line) => line.next.filter((x) => line.next.findIndex((y) => y.key === x.key) === line.next.indexOf(x)).map((x) => [...line.path, x.key]));
      for (let i = 0; queues.some((q) => i < q.length) && nodes < LOOK.nodes; i++) for (const q of queues) {
        if (i >= q.length || nodes >= LOOK.nodes) continue;
        nodes++;
        const r = await attempt(start, q[i], { before: v, used });
        if (!r) continue;
        const mark = signature(r.view);
        if (seen.has(mark)) continue;
        seen.add(mark);
        const line = { path: q[i], next: r.next, score: r.score };
        found.push(line);
        if (!best || line.score > best.score) best = line;
      }
      lines = found.sort((a, b) => b.score - a.score).slice(0, LOOK.width);
    }
    if (!best || best.score <= Math.max(base.score, still.score) + MARGIN) return null;
    const first = find(m, best.path[0]);
    return first ? command(first.action, first.index) : null;
  }

  return {
    // The move to make at this Main Phase question, or null to keep the usual one.
    async idle(m, v, { usual, used, asked, patience }) {
      if (v.turn !== turn) { turn = v.turn; summoned = false; }
      let planned = null;
      if (!broken && asked < patience / 2) {
        try { planned = await alone(data, (simulator) => search(simulator, m, v, { used })); }
        catch (e) { broken = true; onError(e); } // play on without looking ahead
      }
      const made = planned ?? usual;
      if (made.action === Idle.SELECT_SUMMON || made.action === Idle.SELECT_MONSTER_SET) summoned = true;
      return planned;
    },
  };
}
