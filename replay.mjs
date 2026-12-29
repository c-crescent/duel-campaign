// node replay.mjs duel-123.json  -> replays a duel record saved from the game and prints what happened.
// Records only replay on the version that made them: check out the commit in the record's "build" first.
// If the engine itself got stuck, so will this, after printing everything up to that point. Stop it with Ctrl+C.
import { readFileSync } from "node:fs";
import { M, loadRecord, replayDuel } from "./engine.js";
const data = JSON.parse(readFileSync("data.json", "utf8")), record = loadRecord(readFileSync(process.argv[2], "utf8"));
const name = (code) => (code ? data.cards[code]?.name ?? code : "");
let turn = 0;
console.log(`Build ${record.build}, seed ${record.seed}, ${record.answers.length} answers`);
try {
  const r = await replayDuel({ data, record, onEvents: (events) => {
    for (const m of events) {
      if (m.type === M.NEW_TURN) console.log(`\nTurn ${++turn}, player ${m.player}`);
      else if (!M[m.type].startsWith("SELECT_") && m.type !== M.HINT) console.log(" ", M[m.type], name(m.code ?? m.card), m.amount ?? "");
    }
  } });
  console.log("\nResult:", { winner: r.winner, stopped: r.stopped, turns: r.turns, lp: r.lp, problems: r.problems });
} catch (e) { console.log(`\nStopped with an error: ${e.message}`); process.exitCode = 1; }
