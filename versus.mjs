// node versus.mjs [games per deck] [git ref]  -> the CPU in bot.js against the CPU of another commit (default: main),
// both with the same deck. Each shuffle is played twice with the seats swapped, so neither side gets the better cards.
// Win rates are information, not a check.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { createDuel, rng } from "./engine.js";
import * as C from "./campaign.js";
const data = JSON.parse(readFileSync("data.json", "utf8"));
const OLD = "./.sources/old-bot.mjs";

const decks = () => [
  ...data.starters.map((s) => ({ name: s, set: "starters", deck: C.activeDeck(C.newSave(data, s)) })),
  // A boss is measured with the deck of its single duel, and with its match deck below.
  ...data.opponents.map((o) => ({ name: o.name, set: o.bestOf ? "bosses" : `${["Duel Monsters", "GX", "5D's"][o.era - 1]} opponents`, deck: o.deck })),
  ...data.opponents.filter((o) => o.bestOf && JSON.stringify(o.match.deck) !== JSON.stringify(o.deck))
    .map((o) => ({ name: `${o.name}, match`, set: "boss match decks", deck: o.match.deck })),
];

if (isMainThread) {
  const [games = "200", ref = "origin/main"] = process.argv.slice(2);
  mkdirSync(".sources", { recursive: true });
  for (const [name, file] of [["bot.js", OLD], ["planner.js", "./.sources/old-planner.mjs"]])
    writeFileSync(file, execFileSync("git", ["show", `${ref}:${name}`], { encoding: "utf8" })
      .replace('"./engine.js"', '"../engine.js"').replace('"./planner.js"', '"./old-planner.mjs"').replace('"./bot.js"', '"./old-bot.mjs"'));
  const all = decks(), jobs = all.map((_, d) => d), results = [], workers = Math.min(8, availableParallelism());
  await Promise.all(Array.from({ length: workers }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { games: +games } });
    const give = () => (jobs.length ? worker.postMessage(jobs.shift()) : (worker.terminate(), resolve()));
    worker.on("message", (r) => { results[r.d] = r; give(); });
    worker.on("error", reject);
    give();
  })));
  const rate = (list) => {
    const sum = (k) => list.reduce((a, r) => a + r[k], 0);
    return `${((100 * (sum("won") + sum("drawn") / 2)) / sum("games")).toFixed(1)}%`;
  };
  for (const r of results) console.log(rate([r]).padStart(6), all[r.d].name, r.problems.length ? r.problems : "");
  for (const set of [...new Set(all.map((d) => d.set))]) console.log(`${set}: ${rate(results.filter((r) => all[r.d].set === set))}`);
  console.log(`all: ${rate(results)} of ${results.reduce((a, r) => a + r.games, 0)} duels against ${ref}`);
} else {
  const { makeBot } = await import("./bot.js"), { makeBot: makeOld } = await import(OLD), all = decks();
  parentPort.on("message", async (d) => {
    const r = { d, games: 0, won: 0, drawn: 0, problems: [] }, { deck } = all[d];
    for (let i = 0; i < workerData.games; i++) {
      const seed = 100 * d + (i >> 1) + 1, mine = i % 2, rand = rng(seed * 7 + i);
      // An older CPU also takes a skill, before the random numbers.
      const ask = [0, 1].map((p) => (p === mine ? makeBot(data, rand) : makeOld.length === 3 ? makeOld(data, 1, rand) : makeOld(data, rand)));
      try {
        const result = await (await createDuel({ data, decks: [deck, deck], ask, seed })).run();
        r.games++;
        if (result.winner === mine) r.won++; else if (result.winner === 2) r.drawn++;
        r.problems.push(...result.problems);
      } catch (e) { r.problems.push(e.message); }
    }
    r.problems = [...new Set(r.problems)];
    parentPort.postMessage(r);
  });
}
