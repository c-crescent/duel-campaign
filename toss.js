// Coins and dice: how a tossed one looks and lands, and the coin toss that decides who goes first. The designs are
// our own. A result is decided before it is animated; this only shows it.
import { button, h } from "./card-ui.js";

export const LANDED = 950; // milliseconds from the toss to the coin or die lying still, at normal speed
const SPIN = "cubic-bezier(.15,.6,.3,1)";

// Which of a die's nine spots each face fills, and how far to turn the die to bring that face to the front. Opposite
// faces add up to seven.
const PIPS = [[4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const FRONT = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]]; // degrees around x and y, by value
const word = (heads) => (heads ? "Heads" : "Tails");

function coin(heads) {
  const side = (up) => h("span.toss-face", { class: up ? "heads" : "tails" }, h("span.mark"));
  return { body: h("span.toss-coin", {}, side(true), side(false)), name: word(heads), end: [heads ? 0 : 180, 0], turns: [5, 0] };
}
function die(value) {
  const face = (spots, i) => h("span.toss-face", { class: `n${i + 1}` }, Array.from({ length: 9 }, (_, n) => h("span", { class: spots.includes(n) ? "pip" : "" })));
  return { body: h("span.toss-die", {}, PIPS.map(face)), name: String(value), end: FRONT[value - 1] ?? FRONT[0], turns: [2, 3] };
}

// A row of coins (`results` true for heads) or dice (1 to 6). `speed` scales the time; `still` shows them landed.
export function tossed(kind, results, { speed = 1, still = false } = {}) {
  const run = (el, frames, delay, easing = "linear") => el.animate(frames, { duration: LANDED * speed, delay: delay * speed, easing, fill: "both" });
  const tokens = results.map((result, i) => {
    const { body, name, end: [x, y], turns: [overX, overY] } = (kind === "coin" ? coin : die)(result);
    const pose = (dx, dy) => `rotateX(${x - dx}deg) rotateY(${y - dy}deg)`;
    const lift = h("span.toss-lift", {}, body), label = h("strong", {}, name), token = h("span.toss-token", {}, lift, label);
    body.style.transform = pose(0, 0);
    if (!still) {
      const late = i * 90; // several land one after another
      run(body, [{ transform: pose(overX * 360, overY * 360) }, { transform: pose(0, 0) }], late, SPIN);
      run(lift, [{ translate: "0 20px", scale: 0.7, easing: "ease-out" }, { translate: "0 -70px", scale: 1.25, offset: 0.4, easing: "ease-in" },
        { translate: "0 0", scale: 1, offset: 0.78, easing: "ease-out" }, { translate: "0 -10px", offset: 0.89, easing: "ease-in" }, { translate: "0 0" }], late);
      run(label, [{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], late);
    }
    return token;
  });
  const row = h("div.toss-row", {}, tokens);
  return { row, ms: still ? 0 : (LANDED + (results.length - 1) * 90) * speed };
}

// The toss that opens a duel. Heads, and the player chooses; tails, and the opponent goes first. Resolves to whether
// the player goes first, or to null if they leave.
export function openingToss({ root, rival, settings, sounds, heads = Math.random() < 0.5 }) {
  return new Promise((resolve) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, speed = settings.fast ? 0.35 : 1;
    const { row, ms } = tossed("coin", [heads], { speed, still });
    const listening = new AbortController();
    let timer = null;
    const done = (first) => { listening.abort(); clearTimeout(timer); resolve(first); };
    const line = h("p.lead", { role: "status" }, "Tossing the coin…");
    const choice = (label, first, key, cls) => h("button.act", { type: "button", class: cls, "data-hotkey": key, onclick: () => done(first) }, label);
    const choices = h("div.buttons"), leave = button("Back", () => done(null), "plain");
    leave.dataset.back = "";
    const screen = h("main.opening-toss", {}, h("h1", {}, "Coin toss"), row, line, choices, leave);
    root.replaceChildren(screen);
    sounds.play("coinflip");
    const land = () => {
      line.textContent = heads ? "Heads. You choose who goes first." : `Tails. ${rival} goes first.`;
      if (!heads) { // nothing to choose: on to the duel, at once if the screen is pressed
        screen.addEventListener("click", (e) => { if (!e.target.closest("button")) done(false); });
        timer = setTimeout(() => done(false), 1400 * speed);
        return;
      }
      choices.append(choice("Go first", true, "1", "main"), choice("Go second", false, "2"));
      choices.firstChild.focus({ preventScroll: true });
      addEventListener("keydown", (e) => {
        if (!e.repeat && !document.querySelector("dialog[open]")) choices.querySelector(`[data-hotkey="${CSS.escape(e.key)}"]`)?.click();
      }, { signal: listening.signal });
    };
    if (ms) timer = setTimeout(land, ms); else land();
  });
}
