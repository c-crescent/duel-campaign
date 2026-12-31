// node test.mjs 200  -> duels with random cards, then every card in some deck, then each opponent, then every pair of starters, then the economy.
// Fails if any duel reports a problem or doesn't finish. Win rates and prices are information, not checks.
// SHARD=1/2 plays every second duel, so that CI can split them over machines. Its win rates cover only those.
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { rng, shuffle } from "./engine.js";
import * as C from "./campaign.js";
const data = JSON.parse(readFileSync("data.json", "utf8"));
const N = Number(process.argv[2] ?? 200), K = Math.max(4, Math.round(N / 50));
if (!(N >= 1)) throw new Error("Usage: node test.mjs <number of random duels>");
const [part, parts] = (process.env.SHARD ?? "1/1").split("/").map(Number);
if (!(part >= 1 && part <= parts)) throw new Error(`SHARD must look like 1/2, not ${process.env.SHARD}`);
// Only there to stop a duel that never returns. Most take well under a second, but the CPU's longest matches with look
// ahead take about 15, and more than twice that on a busy CI machine.
const DUEL_TIME = 120000;
const problems = {}, played = new Set();
const where = (job) => job.economy ? "the economy simulation" : job.starter ? `${job.starter}, ${job.rival ?? job.opponent}, ${job.i}` : job.decks ? `every-card duel ${job.i} of era ${job.era}` : `random duel ${job.i}`;
const note = (text, job) => { (problems[text] ??= { count: 0, first: where(job) }).count++; };

// The CPU's look ahead (`plan`) makes a duel many times longer. Most of its duels are against bosses, since the other
// opponents are allowed to be easy, with a few random and every-card duels to try it on odd cards.
// A boss is the last opponent of its checkpoint.
const bosses = new Set(data.opponents.filter((o, k) => { const next = data.opponents[k + 1]; return next?.era !== o.era || next.checkpoint !== o.checkpoint; }).map((o) => o.id));
const jobs = [];
// Random duels take turns between the three eras. Each draws from the cards out by the end of its era.
for (let i = 1; i <= N; i++) jobs.push({ i, era: 1 + (i % 3), plan: i % 10 === 0 });
// Then decks that between them hold every card, so none goes unplayed. Each duel stays within one era.
const sizes = { main: 40, extra: 15 }, piles = (era, extra) => shuffle(Object.keys(data.cards).map(Number)
  .filter((id) => data.cards[id].era === era && !(data.cards[id].type & 0x4000) && C.isExtra(data, id) === extra), rng(era));
for (const era of [1, 2, 3]) {
  const main = piles(era, false), extra = piles(era, true), decks = Math.max(Math.ceil(main.length / sizes.main), Math.ceil(extra.length / sizes.extra));
  // The last deck of a pile wraps round to its start.
  const cut = (pile, size, n) => Array.from({ length: Math.min(size, pile.length) }, (_, k) => pile[(n * size + k) % pile.length]);
  const deck = (n) => ({ main: cut(main, sizes.main, n), extra: cut(extra, sizes.extra, n) });
  for (let n = 0; n < decks; n += 2) jobs.push({ i: n / 2 + 1, era, decks: [deck(n), deck(n + 1)], plan: n % 20 === 0 });
}
for (const starter of data.starters) for (const o of data.opponents) for (let i = 1; i <= K; i++) jobs.push({ starter, opponent: o.id, i, plan: i === 1 && bosses.has(o.id) });
// A boss whose match has a deck of its own duels with that too.
for (const starter of data.starters) for (const o of data.opponents)
  if (o.bestOf && JSON.stringify(o.match.deck) !== JSON.stringify(o.deck)) jobs.push({ starter, opponent: o.id, match: true, i: 1, plan: true });
const pairs = data.starters.flatMap((starter, a) => data.starters.slice(a + 1).map((rival) => ({ starter, rival })));
// The structure decks a campaign may start with play the starters too, which is where their strength comes from.
for (const starter of data.openingStructures) for (const rival of data.starters) pairs.push({ starter, rival, opening: true });
for (const pair of pairs) for (let i = 1; i <= N / 2; i++) jobs.push({ ...pair, i });

const queue = jobs.filter((_, k) => k % parts === part - 1), random = queue.filter((job) => !job.starter && !job.decks).length;
let next = 0, done = 0, turns = 0;
const wins = {}, starterWins = {}, t0 = performance.now();
function runJobs() { // one worker; settles when no jobs are left
  return new Promise((resolve) => {
    const worker = new Worker("./duel-worker.mjs");
    let job, timer;
    const give = () => {
      if (next >= queue.length) { worker.terminate(); return resolve(); }
      job = queue[next++];
      timer = setTimeout(() => replace(`the duel was still running after ${DUEL_TIME / 1000} seconds`), DUEL_TIME);
      worker.postMessage(job);
    };
    const replace = (problem) => { clearTimeout(timer); note(problem, job); worker.removeAllListeners(); worker.on("error", () => {}); worker.terminate(); resolve(runJobs()); };
    worker.on("message", (r) => {
      clearTimeout(timer);
      r.problems.forEach((p) => note(p, job));
      if (job.rival) { // a structure deck's games count for it alone, so the starters' rates are against each other only
        for (const [name, won] of [[job.starter, r.won], ...(job.opening ? [] : [[job.rival, r.lost]])]) { const x = (starterWins[name] ??= { won: 0, duels: 0 }); x.duels++; x.won += won; }
      }
      else if (job.match) { /* counted for problems only */ }
      else if (job.starter) { const x = (wins[`${job.starter}/${job.opponent}`] ??= { won: 0, duels: 0 }); x.duels++; x.won += r.won; }
      else if (!job.decks) { turns += r.turns; if (r.finished) done++; r.played.forEach((c) => played.add(c)); }
      give();
    });
    worker.on("error", (e) => replace(`crashed: ${e.message}`));
    give();
  });
}
await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, runJobs));
console.log({ randomDuels: random, finished: done, avgTurns: +(turns / random).toFixed(1), effectsSeen: played.size, seconds: +((performance.now() - t0) / 1000).toFixed(0) });
console.log("problems", problems);
console.log("starters against each other, and opening structure decks against the starters, win rate:", Object.fromEntries(Object.entries(starterWins).map(([name, x]) => [name, `${Math.round((x.won / x.duels) * 100)}%`])));
for (const starter of data.starters)
  console.log(`${starter}, unmodified, win rate:`, Object.fromEntries(data.opponents.map((o) => [o.name, `${Math.round((wins[`${starter}/${o.id}`]?.won / wins[`${starter}/${o.id}`]?.duels) * 100)}%`])));

// How many won duels until every card is owned? Every duel counts as won and none are played: this checks that
// rewards and prices together stay near the target of about 300 wins (PLAN.md).
const singles = new Map(), priceIn = (set, id) => (singles.get(set) ?? singles.set(set, new Map(data.sets[set].map((c) => [c.id, C.TIERS[C.tierOf(c.rarity)].buy]))).get(set)).get(id);
// What the cards a pack is expected to bring, and that the player lacks, would cost one by one, for each DP it costs.
function packValue(s, pack) {
  const { size, price, fixed, slots } = C.formatOf(pack), by = {};
  for (const c of data.sets[pack.set]) (by[C.tierOf(c.rarity)] ??= []).push(c);
  let v = 0;
  for (const [tier, list] of Object.entries(by)) for (const c of list) if (!s.owned[c.id]) {
    const n = fixed ? fixed[tier] ?? 0 : tier === "common" ? size - 1 : slots ? slots[tier] ?? 0 : C.TIERS[tier].slot;
    v += n / list.length * C.TIERS[tier].buy;
  }
  return v / price;
}
function winsToCollectAll(rand) {
  const s = C.newSave(data, data.starters[0]), total = C.progress(data, s).total;
  for (let wins = 1; wins <= 1000; wins++) {
    // The next opponent not beaten yet; after the last one, whoever still hands out tournament cards the player lacks.
    const era = [1, 2, 3].find((e) => data.extras[e].tournament.some((id) => !s.owned[id]));
    const o = data.opponents.find((x) => !s.wins[x.id]) ?? data.opponents.filter((x) => !era || x.era === era).at(-1);
    const { first } = C.recordDuel(s, o, true);
    C.winCards(data, s, o, first, rand);
    for (const name of [...data.starters, ...data.laterStarters.map((d) => d.set)]) C.buyStarter(data, s, name);
    for (const deck of data.structures) if (deck.cards.some((id) => !s.owned[id])) C.buyStructure(data, s, deck);
    for (const e of [3, 2, 1]) while (C.openSpecial(data, s, e, rand));
    const open = C.allPacks(data).filter((p) => C.packOpen(data, s, p)), values = new Map(open.map((p) => [p, packValue(s, p)]));
    while (open.length) {
      const best = open.reduce((a, p) => (values.get(p) > values.get(a) ? p : a));
      if (values.get(best) <= 1 || s.dp < C.formatOf(best).price) break; // saves up for the best one
      C.openPack(data, s, best, rand); values.set(best, packValue(s, best));
    }
    C.convertExtras(data, s);
    // Once a set's packs stop paying off, its last cards are bought one by one.
    for (const p of open) if (values.get(p) <= 1) for (const { id } of data.sets[p.set]) {
      const cost = priceIn(p.set, id);
      if (!s.owned[id] && s.dp >= cost) { s.dp -= cost; s.owned[id] = 1; }
    }
    if (C.progress(data, s).have === total) return wins;
  }
  return Infinity;
}
const collected = winsToCollectAll(rng(5));
console.log("won duels until every card is owned:", collected);
if (collected < 250 || collected > 400) note(`collecting every card takes ${collected} wins, far from the target of 300`, { economy: true });

if (Object.keys(problems).length) {
  console.error(`FAILED: ${Object.keys(problems).length} kinds of problem, listed under "problems".`);
  process.exitCode = 1;
}
