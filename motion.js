// Card animations on the duel screen. duel-ui.js says what happened (a cue) and where; RECIPES says how it looks.
// To animate something new, add a recipe under its cue. Nothing else has to change.
//
// Cues when a card goes somewhere else: draw, set, destroy, banish, return, tribute, discard, move. Without a recipe they use `move`.
// Cues when it stays in place: summon, special, flip, turn, spell, trap, effect, attack, damage, recover. Without a recipe these do nothing.
// A card that was just put on a monster zone is still on its way there when summon or special is cued, so those two take it from where it started.
import { Loc, isFaceDown } from "./engine.js";
import { cardBack, h } from "./card-ui.js";

const DESTROYED = 0x1, TRIBUTED = 0x2, DISCARDED = 0x4000; // the engine's reasons for a move
export function moveCue({ reason, from, to }) {
  if (to.location === Loc.REMOVED) return "banish";
  if (reason & DESTROYED) return "destroy";
  if (reason & TRIBUTED) return "tribute";
  if (reason & DISCARDED) return "discard";
  if (to.location === Loc.HAND || to.location === Loc.DECK || to.location === Loc.EXTRA) return from.location === Loc.DECK ? "draw" : "return";
  const field = Loc.MZONE | Loc.SZONE;
  return to.location & field && !(from.location & field) && isFaceDown(to.position) ? "set" : "move";
}
const TRAVELS = new Set(["draw", "set", "destroy", "banish", "return", "tribute", "discard", "move"]);

// A recipe gets { from, to }: places on the page as { x, y, width, turn }, x and y at the card's centre, turn in degrees. It returns
//   frames, ms, easing  the card's keyframes for Element.animate
//   hold                how long the duel waits, if shorter than ms
//   before, after       "back" to show the card's back at the start or the end; a card whose two sides differ turns over on the way
//   shards              true breaks the card into pieces instead
//   fx                  shapes drawn around the card: { shape, tone, at, size: [w, h] in card widths, frames, delay, ms }
// The card on the table is hidden meanwhile and a copy, the actor, plays the part. A redraw of the table can't cut it short.
const at = (p, scale = 1, more = {}) => ({ translate: `${p.x}px ${p.y}px`, scale, rotate: `${p.turn}deg`, ...more });
const between = (a, b, t, lift = 0) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - lift, turn: a.turn + (b.turn - a.turn) * t });
const OUT = "cubic-bezier(.2,.8,.3,1)";
const GOLD = "#ffe08a", MINT = "#16d3a0", TEAL = "#3fe0c5", PINK = "#ff6fb8", VIOLET = "#a78bfa", AMBER = "#ffb347", RED = "#ff5c6c";
const ring = (p, tone, delay = 0, ms = 420, shape = "ring") => ({ shape, tone, at: p, size: [2.3, 2.3], frames: [{ scale: 0.35, opacity: 1 }, { scale: 1, opacity: 0 }], delay, ms });
const travels = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) >= 8;
// Flies from where the card was to a point over its zone, then comes down. Each leg eases to a stop, so the two join without a jolt.
const viaAbove = (from, to, up, scale, peak) => [at(from, from.width / to.width, { easing: "ease-in-out" }), at({ ...to, y: to.y - to.width * up }, scale, { offset: peak, easing: "ease-in-out" }), at(to)];
const lifted = (p, up) => [at(p), at(p, up, { offset: 0.35 }), at(p, up, { offset: 0.6 }), at(p)];

export const RECIPES = {
  move: ({ from, to }) => ({ frames: [at(from, from.width / to.width), at(to)], ms: travels(from, to) ? 240 : 0, easing: "ease-out" }),
  draw: ({ from, to }) => ({ frames: [at(from, from.width / to.width), at(between(from, to, 0.6, to.width * 0.25), 1.1, { offset: 0.6 }), at(to)], ms: 340, hold: 300, easing: "ease-out" }),
  // Turned face-down on the way, then pressed onto the zone.
  set: ({ from, to }) => ({ frames: [at(from, from.width / to.width), at(to, 1.18, { offset: 0.65 }), at(to, 0.95, { offset: 0.85 }), at(to)], ms: 400, easing: "ease-out", after: "back" }),
  // Shakes, then breaks into pieces.
  destroy: ({ from }) => ({ shards: true, ms: 620, hold: 300, fx: [ring(from, "#ff8a5c", 160, 380)] }),
  // Offered up: swells with light, then is drawn upwards into nothing.
  tribute: ({ from }) => {
    const up = (n) => ({ ...from, y: from.y - from.width * n });
    return { gone: true, frames: [at(from, 1, { filter: "brightness(1)" }), at(up(0.25), 1.15, { filter: "brightness(1.7) sepia(.6)", offset: 0.4 }), at(up(1.3), "0.06 1.7", { filter: "brightness(4) sepia(.6)", opacity: 0 })],
      ms: 640, hold: 440, easing: "ease-in",
      fx: [{ shape: "ring", tone: AMBER, at: from, size: [2.3, 2.3], frames: [{ scale: 1, opacity: 0 }, { scale: 0.7, opacity: 1, offset: 0.4 }, { scale: 0.1, opacity: 0 }], ms: 420 },
        { shape: "beam", tone: AMBER, at: up(1.2), size: [0.9, 4], frames: [{ opacity: 0, scale: "1 0.2" }, { opacity: 1, scale: "1 1", offset: 0.4 }, { opacity: 0, scale: "0.1 1.1" }], delay: 190, ms: 560 }] };
  },
  // Pulled out of the hand, then tossed onto the Graveyard.
  discard: ({ from, to }) => {
    const small = from.width / to.width, out = between(from, to, 0.18);
    return { frames: [at(from, small), at({ ...out, turn: from.turn - 12 }, small * 1.3, { offset: 0.35 }), at({ ...between(from, to, 0.7, to.width * 0.5), turn: to.turn + 14 }, 1.1, { offset: 0.72 }), at(to)],
      ms: 560, hold: 470, easing: "ease-in-out",
      fx: [{ shape: "glow", tone: RED, at: out, size: [2, 2.6], frames: [{ opacity: 0, scale: 0.7 }, { opacity: 0.9, scale: 1, offset: 0.4 }, { opacity: 0, scale: 1.2 }], delay: 60, ms: 420 },
        ring(to, RED, 500, 340)] };
  },
  // Spins away into a rift.
  banish: ({ from }) => ({ gone: true, frames: [at(from), at({ ...from, turn: from.turn - 25 }, 1.12, { offset: 0.25 }), at({ ...from, turn: from.turn + 400 }, 0, { opacity: 0.3 })], ms: 620, hold: 460, easing: "ease-in",
    fx: [{ shape: "rift", tone: VIOLET, at: from, size: [2.1, 2.1], frames: [{ scale: 0, rotate: "0deg" }, { scale: 1, rotate: "200deg", offset: 0.45 }, { scale: 0, rotate: "520deg" }], ms: 760 }] }),
  // Lifts off the table and flies back in an arc.
  return: ({ from, to }) => ({ frames: [at(from, from.width / to.width), at(between(from, to, 0.15, from.width * 0.35), 1.2 * from.width / to.width, { offset: 0.35 }), at(to)], ms: 440, hold: 380, easing: "ease-in-out",
    fx: [{ shape: "glow", tone: "#9ad7ff", at: from, size: [1.5, 2], frames: [{ opacity: 0.9, scale: 0.8 }, { opacity: 0, scale: 1.25 }], ms: 360 }] }),
  // Lands hard on its zone.
  summon: ({ from, to }) => {
    const moving = travels(from, to);
    return { frames: moving ? viaAbove(from, to, 0, 1.4, 0.6) : [at(to, 1.4), at(to, 0.94, { offset: 0.5 }), at(to)],
      ms: moving ? 500 : 340, easing: moving ? "linear" : "ease-in", fx: [ring(to, MINT, moving ? 420 : 150, 440)] };
  },
  // Comes down in a pillar of light. A card from elsewhere flies up into the light first.
  special: ({ from, to }) => {
    const moving = travels(from, to), late = moving ? 150 : 0;
    return { frames: moving ? viaAbove(from, to, 0.6, 1.15, 0.55) : [at({ ...to, y: to.y - to.width * 1.1 }, 1.15, { opacity: 0 }), at({ ...to, y: to.y - to.width * 0.5 }, 1.15, { opacity: 1, offset: 0.35 }), at(to)],
      ms: moving ? 640 : 520, easing: moving ? "linear" : OUT,
      fx: [{ shape: "beam", tone: GOLD, at: { ...to, y: to.y - to.width * 1.2 }, size: [1.15, 4], frames: [{ opacity: 0, scale: "0.1 1" }, { opacity: 1, scale: "1 1", offset: 0.3 }, { opacity: 0, scale: "0.5 1" }], delay: late, ms: 680 },
        ring(to, GOLD, moving ? 540 : 330, 460, "burst")] };
  },
  flip: ({ from, to }) => ({ frames: [at(from), at(between(from, to, 0.5), 1.22, { offset: 0.5 }), at(to)], ms: 380, easing: "ease-in-out", before: "back" }),
  turn: ({ from, to }) => ({ frames: [at(from), at(between(from, to, 0.5), 1.1, { offset: 0.5 }), at(to)], ms: 300, easing: "ease-in-out" }),
  // A Spell rises and shines; a Trap snaps open.
  spell: ({ to }) => ({ frames: lifted(to, 1.3), ms: 620, hold: 540, easing: "ease-in-out",
    fx: [{ shape: "burst", tone: TEAL, at: to, size: [3.2, 3.2], frames: [{ scale: 0.3, rotate: "0deg", opacity: 0 }, { scale: 0.9, rotate: "25deg", opacity: 1, offset: 0.4 }, { scale: 1.1, rotate: "50deg", opacity: 0 }], ms: 700 }, ring(to, TEAL, 180, 460)] }),
  trap: ({ to }) => ({ frames: [at(to), at(to, 1.36, { offset: 0.18 }), ...[-6, 6, -4, 3].map((d, i) => at({ ...to, turn: to.turn + d }, 1.3, { offset: 0.3 + i * 0.1 })), at(to)], ms: 620, hold: 540, easing: "ease-out",
    fx: [ring(to, PINK, 60, 420, "jaws"), ring(to, PINK, 220, 420, "jaws")] }),
  effect: ({ to }) => ({ frames: lifted(to, 1.2), ms: 460, hold: 380, easing: "ease-in-out", fx: [ring(to, GOLD, 100, 420)] }),
  attack: ({ from, to }) => ({ frames: [at(from), at({ ...between(from, to, 0.8), turn: from.turn }, 1, { offset: 0.45 }), at(from)], ms: 480, hold: 520, easing: "ease-in-out" }),
};
// Pieces of a card: a corner list each, and which way they fly, in card widths.
const SHARDS = [["0 0, 55% 0, 42% 38%, 0 30%", -0.55, -0.6, -40], ["55% 0, 100% 0, 100% 42%, 42% 38%", 0.6, -0.5, 35], ["0 30%, 42% 38%, 50% 66%, 0 72%", -0.7, 0.1, -25],
  ["42% 38%, 100% 42%, 100% 70%, 50% 66%", 0.7, 0.15, 30], ["0 72%, 50% 66%, 40% 100%, 0 100%", -0.45, 0.7, -50], ["50% 66%, 100% 70%, 100% 100%, 40% 100%", 0.5, 0.75, 45]];

const picture = (el) => (el.matches(".face, .back") ? el : el.querySelector(".face, .back"));
const showsBack = (pic) => pic.matches(".back");
// Where an element is now, with a copy of the card drawn in it. Take it before a redraw to animate from there.
export function placeOf(el) {
  if (!el) return null;
  const pic = picture(el), r = (pic ?? el).getBoundingClientRect(), copy = pic?.cloneNode(true) ?? null;
  copy?.classList.remove("set"); // the dimming of your own face-down cards
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: pic?.offsetWidth || r.width, turn: (el.closest(".theirs, .rival-hand") ? 180 : 0) + (el.closest(".card.defense") ? 90 : 0), pic: copy };
}

// The middle of a row, such as a hand, whatever cards it holds.
export function middleOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, width: r.width, turn: 0 };
}

export function createStage({ settings }) {
  const layer = h("div.stage", { "aria-hidden": "true" }), away = new Map(), still = matchMedia("(prefers-reduced-motion: reduce)");
  // Plays a cue for the card in `el`. `from` and `to` default to where it is now. Returns the milliseconds the duel should wait.
  function play(cue, { el, from = placeOf(el), to = placeOf(el), delay = 0 }) {
    const recipe = RECIPES[cue] ?? (TRAVELS.has(cue) ? RECIPES.move : null);
    if (!recipe || !from || !to || still.matches) return 0;
    const { frames, ms, easing, before, after, shards, gone, fx = [], hold = ms } = recipe({ from, to }), speed = settings.fast ? 0.35 : 1;
    const run = (node, keyframes, length, wait = 0, ease = "ease-out") => node.animate(keyframes, { duration: length * speed, delay: (delay + wait) * speed, easing: ease, fill: "both" });
    for (const f of fx) {
      const el = h(`div.fx.${f.shape}`), size = f.size.map((n) => n * f.at.width);
      Object.assign(el.style, { left: `${f.at.x - size[0] / 2}px`, top: `${f.at.y - size[1] / 2}px`, width: `${size[0]}px`, height: `${size[1]}px` });
      el.style.setProperty("--tone", f.tone);
      layer.append(el);
      run(el, f.frames, f.ms, f.delay).finished.catch(() => {}).then(() => el.remove());
    }
    // Where the card is when it's done. An attack comes back: what it goes for (a face-down card, a whole hand) only says which way.
    const ends = gone || shards || cue === "attack" ? from : to;
    const first = before === "back" ? cardBack() : from.pic ?? to.pic, last = after === "back" ? cardBack() : gone || shards ? null : ends.pic ?? from.pic;
    if (!first || !ms) return ms && hold;
    const actor = h("div.actor"), key = gone || shards || el?.matches(".pile") ? null : el?.dataset.key;
    actor.style.setProperty("--w", `${ends.width}px`);
    layer.append(actor);
    if (key) { away.get(key)?.remove(); away.set(key, actor); el.classList.add("away"); } // the table shows the card again when its actor is done
    let acting;
    if (shards) {
      actor.style.translate = `${from.x}px ${from.y}px`; actor.style.rotate = `${from.turn}deg`;
      acting = SHARDS.map(([corners, x, y, spin]) => {
        const piece = first.cloneNode(true), far = (n) => `calc(-50% + ${n * from.width}px)`, home = "-50% -50%";
        piece.style.clipPath = `polygon(${corners})`;
        actor.append(piece);
        return run(piece, [{ translate: home }, { translate: "-46% -50%", offset: 0.08 }, { translate: "-54% -50%", offset: 0.16 }, { translate: home, rotate: "0deg", filter: "brightness(2.2)", opacity: 1, offset: 0.26 },
          { translate: `${far(x)} ${far(y)}`, rotate: `${spin}deg`, filter: "brightness(1)", opacity: 0 }], ms);
      }).at(-1);
    } else {
      actor.append(first);
      if (last && last !== first && showsBack(first) !== showsBack(last)) { // turn over halfway
        actor.append(last);
        run(first, [{ transform: "perspective(600px) rotateY(0)" }, { transform: "perspective(600px) rotateY(90deg)", offset: 0.4 }, { transform: "perspective(600px) rotateY(90deg)" }], ms);
        run(last, [{ transform: "perspective(600px) rotateY(-90deg)" }, { transform: "perspective(600px) rotateY(-90deg)", offset: 0.4 }, { transform: "perspective(600px) rotateY(0)", offset: 0.8 }, { transform: "perspective(600px) rotateY(0)" }], ms);
      }
      acting = run(actor, frames, ms, 0, easing);
    }
    const done = () => {
      actor.remove();
      if (key && away.get(key) === actor) { away.delete(key); layer.parentElement?.querySelector(`.away[data-key="${key}"]`)?.classList.remove("away"); }
    };
    acting.finished.then(done, done);
    return delay + hold;
  }
  // Life points lost, written where the blow lands. It shows under reduced motion too, standing still.
  function hit(place, amount) {
    const el = h("strong.hit", {}, `−${amount}`), y = Math.min(Math.max(place.y, 30), innerHeight - 30); // a hand can reach past the window's edge
    Object.assign(el.style, { left: `${place.x}px`, top: `${y}px` });
    layer.append(el);
    const ms = settings.fast ? 700 : 1300;
    if (still.matches) return void setTimeout(() => el.remove(), ms);
    el.animate([{ opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, offset: 0.15 }, { opacity: 1, translate: "-50% -60%", offset: 0.7 }, { opacity: 0, translate: "-50% -110%" }], { duration: ms, fill: "both" })
      .finished.catch(() => {}).then(() => el.remove());
  }
  return { layer, play, hit, isAway: (key) => away.has(key) };
}
