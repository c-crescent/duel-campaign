// The page's side of a duel: starts the engine in a Web Worker and passes its questions and events on.
// The engine can hang, and only a worker can be stopped from outside. See engine-worker.js.
import code from "engine-worker-code"; // the bundled worker; build.mjs fills this in

// Runs the worker's code on the page itself, for viewers that block workers. The page can't interrupt it if the engine hangs.
function onPage() {
  const { port1, port2 } = new MessageChannel(), script = document.createElement("script"); // the ports copy messages, as a worker does
  script.textContent = `window.duelEngine = (postMessage) => { let onmessage; ${code}\n; return (e) => onmessage(e); };`;
  document.head.append(script);
  script.remove();
  if (!window.duelEngine) throw new Error("This page may not run the engine");
  port2.onmessage = window.duelEngine((message) => port2.postMessage(message));
  delete window.duelEngine;
  port1.terminate = () => { port1.close(); port2.close(); };
  return port1;
}

const QUIET = 5000; // milliseconds without a word from the engine before the page offers to end the duel
let url, blocked = false;

// `ask(m, context)` returns the player's answer. `onStuck(true)` means the engine has gone quiet, `onStuck(false)` that it is back.
// `run()` resolves to the engine's result, or to null after `end()`.
export function hostDuel({ data, decks, human, ask, onEvents, onStuck }) {
  let worker, record = null, busy = 0, stuck = false, heard = false, timer, finish, fail;
  const over = new Promise((resolve, reject) => { finish = resolve; fail = reject; });
  over.catch(() => {}); // run() reports it
  const close = () => { clearInterval(timer); worker?.terminate(); };
  const setStuck = (value) => { if (stuck !== value) { stuck = value; onStuck(value); } };
  const send = (message) => { busy = performance.now(); worker.postMessage(message); };

  const receive = async ({ data: message }) => {
    busy = message.type === "answer" || message.type === "record" || message.type === "takeback" ? performance.now() : null; // null: the engine waits for us
    setStuck(false);
    try {
      heard = true;
      switch (message.type) {
        case "record": record = message.record; break;
        case "answer": record.answers.push(message.answer); break;
        case "takeback": record.answers.length = message.answers; break;
        case "events": await onEvents(message.events, message.view); send({ type: "reply" }); break;
        case "ask": send({ type: "reply", answer: await ask(message.m, message) }); break;
        case "done": close(); finish(message.result); break;
        case "failed": broke(message.detail); break;
      }
    } catch (e) { close(); fail(e); }
  };
  // A failure before the duel exists means that this browser or viewer won't run the engine.
  const broke = (detail) => { close(); fail(Object.assign(new Error(detail || "The duel engine could not start"), { blocked: !record })); };
  const start = () => {
    try { worker = blocked ? onPage() : new Worker(url ??= URL.createObjectURL(new Blob([code], { type: "text/javascript" }))); }
    catch (e) { if (blocked) return broke(e.message); blocked = true; return start(); }
    worker.onmessage = receive;
    worker.onerror = (e) => { if (heard) return broke(e.message); worker.terminate(); blocked = true; start(); };
    send({ type: "start", data, decks, human });
  };
  timer = setInterval(() => { if (busy !== null && performance.now() - busy > QUIET) setStuck(true); }, 1000);
  start();

  return { run: () => over, end: () => { close(); finish(null); }, get record() { return record; } };
}
