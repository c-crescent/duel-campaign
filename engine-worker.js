// Runs one duel, and its CPU player, in a Web Worker. duel-host.js is the page's side of the conversation.
import { runDuel } from "./engine.js";
import { makeBot } from "./bot.js";

let answered; // settles when the page replies
const wait = (message) => new Promise((resolve) => { answered = resolve; postMessage(message); });

async function start({ data, decks, human }) {
  const ask = [], cpu = 1 - human;
  ask[human] = (m, { hint, retries, view, back }) => wait({ type: "ask", m, hint, retries, view, back });
  ask[cpu] = makeBot(data, Math.random);
  const { record, ...result } = await runDuel({ data, decks, human, ask,
    onEvents: (events, view) => wait({ type: "events", events, view: view(human) }),
    onStart: (record) => postMessage({ type: "record", record }),
    // Sent before the engine acts on it, so the page has the whole record even if the engine never returns.
    onAnswer: (answer) => postMessage({ type: "answer", answer }),
    onTakeBack: (answers) => postMessage({ type: "takeback", answers }),
  });
  postMessage({ type: "done", result });
}
onmessage = ({ data: message }) => {
  if (message.type === "start") start(message).catch((e) => postMessage({ type: "failed", detail: e.message }));
  else answered(message.answer);
};
