// Plays the duels test.mjs hands it, one at a time, so a duel that never returns can be stopped from outside.
import { readFileSync } from "node:fs";
import { parentPort } from "node:worker_threads";
import { createDuel, rng, shuffle } from "./engine.js";
import { makeBot } from "./bot.js";
import * as C from "./campaign.js";
const data = JSON.parse(readFileSync("data.json", "utf8"));
const all = Object.keys(data.cards).map(Number).filter((id) => !(data.cards[id].type & 0x4000));
const extras = all.filter((id) => C.isExtra(data, id)), mains = all.filter((id) => !C.isExtra(data, id));

async function play({ starter, opponent, rival, i, era, decks: given }) {
  let decks, seed = i, mySide = 0;
  if (starter) {
    const o = rival ? { deck: C.activeDeck(C.newSave(data, rival)) } : data.opponents.find((x) => x.id === opponent), mine = C.activeDeck(C.newSave(data, starter));
    mySide = i % 2 ? 0 : 1; seed = 1000 + i;
    decks = mySide ? [o.deck, mine] : [mine, o.deck];
  } else if (given) {
    decks = given; seed = era * 1000 + i;
  } else {
    const r = rng(i), upTo = (list) => list.filter((id) => data.cards[id].era <= era);
    const deck = () => ({ main: shuffle(upTo(mains), r).slice(0, 40), extra: shuffle(upTo(extras), r).slice(0, 15) });
    decks = [deck(), deck()];
  }
  const rand = rng(seed * 7 + 1), problems = [], played = new Set();
  // Looking ahead makes a duel several times longer, so only the random duels and one duel against each opponent use it.
  const plan = !starter || (i === 1 && !rival && starter === data.starters[0]);
  const ask = [0, 1].map(() => makeBot(data, rand, { plan, onPlanError: (e) => problems.push(`looking ahead failed: ${e.message}`) })).map((bot) => (m, ctx) => {
    if (ctx.retries === 1) problems.push(`rejected answer, prompt type ${m.type}`);
    return bot(m, ctx);
  });
  const onEvents = (ev) => ev.forEach((m) => { if (m.triggering_controller !== undefined) played.add(m.code); });
  let r = { winner: null, turns: 0 };
  try {
    r = await (await createDuel({ data, decks, ask, seed, onEvents })).run();
    problems.push(...r.problems);
    if (r.winner === null) problems.push("the duel broke off without a result");
    if (r.stopped) problems.push(`the duel hit the limit on ${r.stopped}`);
  } catch (e) { problems.push(e.message); }
  return { finished: r.winner !== null && !r.stopped, won: r.winner === mySide, lost: r.winner === 1 - mySide, turns: r.turns, played: [...played], problems };
}
parentPort.on("message", async (job) => parentPort.postMessage(await play(job)));
