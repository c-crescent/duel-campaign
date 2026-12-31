// Dragging a card from one list to another, with a mouse, a pen or a finger. A finger's up and down swipe still
// scrolls a list, so it picks a card up by resting on it, or by setting off sideways.
import { h } from "./card-ui.js";

const HOLD = 250; // ms a finger rests on a card before it is picked up

const reach = (r, [x, y]) => Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
const apart = (r, [x, y]) => Math.hypot((r.left + r.right) / 2 - x, (r.top + r.bottom) / 2 - y);
const holds = (a, b) => a.left <= b.left && a.top <= b.top && a.right >= b.right && a.bottom >= b.bottom;
const MISS = 48; // px a drop may fall short of a place

// How far the carried card's middle is from the pointer. It stays where the card was taken hold of.
export function grip(card, x, y) {
  const r = card.getBoundingClientRect();
  return [x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2];
}

// The place a card is dropped on. The pointer or the card's middle may be on it, or just short of it.
// `home` is where the card came from: there, a near miss puts it back.
export function aim(places, rect, pointer, [dx, dy], home = []) {
  const card = [pointer[0] - dx, pointer[1] - dy], back = home.some((h) => !reach(h.getBoundingClientRect(), pointer));
  let best = null;
  for (const place of places) {
    const r = rect(place), far = Math.min(reach(r, pointer), reach(r, card));
    if (far >= MISS || far > 0 && back) continue;
    // Of two places, one inside the other wins: a tab lies within its column. Otherwise the one the card is more over.
    if (!best || far < best.far || far === best.far && !holds(r, best.r) && (holds(best.r, r) || apart(r, card) < apart(best.r, card))) best = { place, r, far };
  }
  return best?.place ?? null;
}

// `targets(card)` says where a card button can be dropped: [{ els, drop() }]. With none, the card stays put.
export function dragCards(root, targets) {
  root.addEventListener("pointerdown", (e) => {
    const card = e.target.closest("button.card[data-card]");
    if (!card || e.button !== 0 || !e.isPrimary) return;
    const mouse = e.pointerType === "mouse", x = e.clientX, y = e.clientY, end = new AbortController();
    const held = grip(card.firstElementChild, x, y);
    let places = null, ghost = null, over = null;
    const marked = () => places.flatMap((p) => p.els);
    const at = (cx, cy) => aim(places.flatMap((place) => place.els.map((el) => ({ place, el }))), (p) => p.el.getBoundingClientRect(), [cx, cy], held,
      [card.closest("[data-list]")]);
    const follow = (cx, cy) => {
      ghost.style.translate = `${cx - held[0]}px ${cy - held[1]}px`;
      const next = at(cx, cy);
      if (next?.el !== over?.el) { over?.el.classList.remove("aimed"); next?.el.classList.add("aimed"); }
      over = next;
    };
    const stop = () => {
      clearTimeout(timer); end.abort();
      if (!ghost) return;
      ghost.remove(); card.classList.remove("lifted"); over?.el.classList.remove("aimed");
      for (const el of marked()) el.classList.remove("drop");
    };
    const lift = (cx, cy) => {
      clearTimeout(timer);
      places = card.isConnected ? targets(card) : [];
      if (!places.length) return stop();
      ghost = h("div.ghost.carried", {}, card.firstElementChild.cloneNode(true));
      ghost.style.setProperty("--w", `${card.firstElementChild.offsetWidth}px`);
      document.body.append(ghost);
      card.classList.add("lifted");
      for (const el of marked()) el.classList.add("drop");
      follow(cx, cy);
    };
    const timer = mouse ? 0 : setTimeout(() => lift(x, y), HOLD);
    const on = (type, listener, options) => window.addEventListener(type, listener, { signal: end.signal, ...options });
    on("pointermove", (m) => {
      if (m.pointerId !== e.pointerId) return;
      if (ghost) return follow(m.clientX, m.clientY);
      if (mouse && !m.buttons) return stop();
      const dx = Math.abs(m.clientX - x), dy = Math.abs(m.clientY - y);
      if (Math.hypot(dx, dy) < (mouse ? 5 : 9)) return;
      if (mouse || dx > dy) lift(m.clientX, m.clientY); else stop(); // otherwise the list is being scrolled
    });
    on("pointerup", (u) => {
      if (u.pointerId !== e.pointerId) return;
      const carried = ghost, to = carried && at(u.clientX, u.clientY);
      stop();
      if (!carried) return;
      // The click that ends a drag is not a choice.
      const swallow = (c) => c.stopPropagation();
      window.addEventListener("click", swallow, true); setTimeout(() => window.removeEventListener("click", swallow, true), 0);
      if (to && root.isConnected) to.place.drop();
    });
    on("pointercancel", (c) => { if (c.pointerId === e.pointerId) stop(); });
    on("blur", stop);
    on("keydown", (k) => { if (k.key === "Escape" && ghost) { k.preventDefault(); k.stopPropagation(); stop(); } }, { capture: true }); // the editor stays open
    // Once a finger holds a card, moving it must not scroll, and resting it is not a right click.
    on("touchmove", (t) => { if (ghost) t.preventDefault(); }, { passive: false });
    on("contextmenu", (c) => { if (!mouse) { c.preventDefault(); c.stopImmediatePropagation(); } }, { capture: true });
  });
}
