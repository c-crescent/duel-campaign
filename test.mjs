// node test.mjs 200  -> duels with random cards from the whole pool, then each opponent, then the economy
import { readFileSync } from "node:fs";
import { createDuel, rng, shuffle } from "./engine.js";
import { makeBot } from "./bot.js";
import * as C from "./campaign.js";
const data = JSON.parse(readFileSync("data.json", "utf8"));
const N = Number(process.argv[2] ?? 200);
const problems = {}, prompts = {}, played = new Set();
const note = (k) => { problems[k] = (problems[k] ?? 0) + 1; };

async function duel(decks, skills, seed) {
  const rand = rng(seed * 7 + 1), bots = skills.map((k) => makeBot(data, k, rand));
  let rejected = 0;
  const ask = bots.map((b) => (m, ctx) => {
    prompts[m.type] = (prompts[m.type] ?? 0) + 1;
    if (ctx.retries) { rejected++; if (ctx.retries === 1) note(`rejected answer, prompt type ${m.type}`); }
    return b(m, ctx);
  });
  const g = await createDuel({ data, decks, ask, seed, onEvents: (ev) => ev.forEach((m) => { if (m.triggering_controller !== undefined) played.add(m.code); }) });
  const r = await g.run();
  r.problems.forEach(note);
  return r;
}
const all = Object.keys(data.cards).map(Number), extras = all.filter((id) => C.isExtra(data, id)), mains = all.filter((id) => !C.isExtra(data, id));
let done = 0, turns = 0, t0 = performance.now();
for (let i = 1; i <= N; i++) {
  const r = rng(i), deck = () => ({ main: shuffle(mains, r).slice(0, 40), extra: shuffle(extras, r).slice(0, 15) });
  try { const x = await duel([deck(), deck()], [1, 1], i); if (x.winner !== null) done++; turns += x.turns; }
  catch (e) { note(e.message); }
}
console.log({ randomDuels: N, finished: done, avgTurns: +(turns / N).toFixed(1), msEach: +((performance.now() - t0) / N).toFixed(0), effectsSeen: played.size });
console.log("problems", problems);

const K = Math.max(20, Math.round(N / 5));
for (const starter of data.starters) {
  const row = {};
  for (const o of data.opponents) {
    let w = 0;
    for (let i = 1; i <= K; i++) {
      const flip = i % 2, mine = C.newSave(data, starter).deck;
      const r = await duel(flip ? [mine, o.deck] : [o.deck, mine], flip ? [1, o.skill] : [o.skill, 1], 1000 + i);
      if (r.winner === (flip ? 0 : 1)) w++;
    }
    row[o.name] = `${Math.round((w / K) * 100)}%`;
  }
  console.log(`${starter}, unmodified, win rate:`, row);
}
// How many packs until each set is complete, selling spares and buying the last cards?
const runs = 200, r = rng(5), out = {};
for (const p of data.packs) {
  let spent = 0;
  for (let i = 0; i < runs; i++) {
    const s = C.newSave(data, data.starters[0]); data.opponents.forEach((o) => { s.wins[o.id] = 1; }); s.dp = 1e6;
    for (;;) {
      C.openPack(data, s, p, r); C.sellSpares(data, s);
      const cost = data.sets[p.set].filter((c) => !s.owned[c.id]).reduce((a, c) => a + C.TIERS[C.cardTier(data, s, c.id)].buy, 0);
      if (!cost || cost < 1500) { spent += 1e6 - s.dp + cost; break; }
    }
  }
  out[p.code] = Math.round(spent / runs);
}
console.log("average DP to complete each set:", out);
