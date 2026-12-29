// Runs one duel, and its CPU player, in a Web Worker. duel-host.js is the page's side of the conversation.
import { createDuel } from "./engine.js";
import { makeBot } from "./bot.js";

let answered; // settles when the page replies
const wait = (message) => new Promise((resolve) => { answered = resolve; postMessage(message); });

async function start({ data, decks, human, skill }) {
  const ask = [], cpu = 1 - human;
  ask[human] = (m, { hint, retries, view }) => wait({ type: "ask", m, hint, retries, view });
  ask[cpu] = makeBot(data, skill, Math.random);
  const duel = await createDuel({ data, decks, ask,
    onEvents: (events, view) => wait({ type: "events", events, view: view(human) }),
    // Sent before the engine acts on it, so the page has the whole record even if the engine never returns.
    onAnswer: (answer) => postMessage({ type: "answer", answer }),
  });
  postMessage({ type: "record", record: duel.record });
  const { record, ...result } = await duel.run();
  postMessage({ type: "done", result });
}
onmessage = ({ data: message }) => {
  if (message.type === "start") start(message).catch((e) => postMessage({ type: "failed", detail: e.message }));
  else answered(message.answer);
};
