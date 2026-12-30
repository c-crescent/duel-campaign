// Dragging a card from one list to another, with a mouse, a pen or a finger. A finger's up and down swipe still
// scrolls a list, so it picks a card up by resting on it, or by setting off sideways.
import { h } from "./card-ui.js";

const HOLD = 250; // ms a finger rests on a card before it is picked up

// `targets(card)` says where a card button can be dropped: [{ els, drop() }]. With none, the card stays put.
export function dragCards(root, targets) {
  root.addEventListener("pointerdown", (e) => {
    const card = e.target.closest("button.card[data-card]");
    if (!card || e.button !== 0 || !e.isPrimary) return;
    const mouse = e.pointerType === "mouse", x = e.clientX, y = e.clientY, end = new AbortController();
    let places = null, ghost = null, over = null;
    const marked = () => places.flatMap((p) => p.els);
    const at = (cx, cy) => {
      const hit = document.elementFromPoint(cx, cy);
      for (const place of places) for (const el of place.els) if (el.contains(hit)) return { place, el };
      return null;
    };
    const follow = (cx, cy) => {
      ghost.style.translate = `${cx}px ${cy}px`;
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
