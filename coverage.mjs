// Which cards' effects have run, and what breaks when they do.
//   node coverage.mjs random 4250     random decks played by the CPU, as npm test plays them
//   node coverage.mjs cards [tries]   duels set up around each card that random play didn't reach
// Results add up in coverage.json. A clean run means nothing broke, not that a card does what its text says.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";
import { allCards, rank } from "./coverage-duel.mjs";

const data = JSON.parse(readFileSync("data.json", "utf8"));
const [mode = "random", count] = process.argv.slice(2);
const FILE = process.env.COVERAGE ?? "coverage.json";
const saved = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { has: {}, ran: {}, chained: {}, problems: {}, duels: 0 };
const union = (into, from) => { for (const [code, list] of Object.entries(from)) into[code] = [...new Set([...(into[code] ?? []), ...list])]; };
const add = (r, job) => {
  saved.duels++;
  union(saved.has, r.has); union(saved.ran, r.ran);
  for (const c of r.chained) saved.chained[c] = 1;
  for (const p of r.problems) {
    const x = (saved.problems[p] ??= { count: 0, jobs: [] });
    x.count++; if (x.jobs.length < 5) x.jobs.push(job);
  }
};
const cards = allCards(data);
const covered = (id) => rank(data, saved, id) === "ran";

const queue = [];
if (mode === "random") for (let i = 1; i <= Number(count ?? 200); i++) queue.push({ kind: "random", seed: i, era: 1 + (i % 3) });
const tries = mode === "cards" ? Number(count ?? 30) : 0;
const waiting = mode === "cards" ? cards.filter((id) => !covered(id)) : [];
const attempts = new Map();
// Cards take turns, so that every card gets its first tries before any gets its last.
let turn = 0;
function nextJob() {
  if (queue.length) return queue.shift();
  while (waiting.length) {
    const i = turn++ % waiting.length, code = waiting[i], n = (attempts.get(code) ?? 0) + 1;
    if (covered(code) || n > tries) { waiting.splice(i, 1); turn = i; continue; }
    attempts.set(code, n);
    return { kind: "card", code, seed: code % 100000 + n * 100003 };
  }
  return null;
}
const DUEL_TIME = 60000;
let started = 0;
const t0 = Date.now(), report = () => {
  writeFileSync(FILE, JSON.stringify(saved));
  console.log(`${started} duels, ${cards.filter(covered).length} of ${cards.length} cards ran, ${Object.keys(saved.problems).length} kinds of problem, ${Math.round((Date.now() - t0) / 1000)} s`);
};
function runJobs() {
  return new Promise((resolve) => {
    const worker = new Worker("./coverage-duel.mjs");
    let job, timer;
    const give = () => {
      job = nextJob();
      if (!job) { worker.terminate(); return resolve(); }
      if (++started % 2000 === 0) report();
      timer = setTimeout(() => replace("the duel was still running after 60 seconds"), DUEL_TIME);
      worker.postMessage(job);
    };
    const replace = (problem) => { clearTimeout(timer); add({ has: {}, ran: {}, chained: [], problems: [problem] }, job); worker.removeAllListeners(); worker.on("error", () => {}); worker.terminate(); resolve(runJobs()); };
    worker.on("message", (r) => { clearTimeout(timer); add(r, job); give(); });
    worker.on("error", (e) => replace(`crashed: ${e.message}`));
    give();
  });
}
await Promise.all(Array.from({ length: availableParallelism() }, runJobs));
report();
const by = {};
for (const id of cards) (by[rank(data, saved, id)] ??= []).push(id);
console.log(Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.length])), "activated:", cards.filter((id) => saved.chained[id]).length);
for (const [p, x] of Object.entries(saved.problems).sort((a, b) => b[1].count - a[1].count).slice(0, 60)) console.log(x.count, p, JSON.stringify(x.jobs[0]));
