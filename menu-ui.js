// The menu screens: a menu pinned to the right, and the panel that slides in from the left beside it.
// The page itself never scrolls; a list marked with `data-list` does, and keeps its place when redrawn.
import { NAME, h } from "./card-ui.js";

export function createMenu(root) {
  let shown = "", was = null, close = null;
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && close && !document.querySelector("dialog[open]") && root.querySelector("main.shell")) { e.preventDefault(); close(); }
  });

  // The strip across the top holds the title, `status` and Back. `mode` names the menu (the main menu has none).
  // `items` are [key, label, go, disabled].
  // `panel` is { key, title, heading, body, close, full } or null; `heading` is shown in place of the title. A full panel takes the menu's room too.
  const show = function ({ mode = null, status = null, items, back = null, panel = null, about = null }) {
    const key = panel ? `${mode}/${panel.key}` : `${mode}`;
    const places = new Map([...root.querySelectorAll("[data-list]")].map((l) => [l.dataset.list, l.scrollTop]));
    const focused = document.activeElement?.closest?.("[data-item]")?.dataset.item;
    document.title = [panel?.title, mode, NAME].filter(Boolean).join(" · ");
    close = panel?.close ?? back;

    const item = ([id, label, go, disabled], i) => h("li", {},
      h("button.item", { type: "button", "data-item": id, "data-sound": "menu", disabled, "aria-current": panel?.key === id ? "page" : undefined, onclick: go },
        h("span", {}, label)), h("span.number", { "aria-hidden": "true" }, String(i + 1).padStart(3, "0")));
    const slot = panel
      ? h("section.panel", { class: shown === key ? "" : "enter", tabindex: -1, "data-panel": panel.key, "aria-label": panel.title },
        h("header", {}, h("h1", {}, panel.heading ?? panel.title), panel.close ? h("button.plain", { type: "button", "aria-label": "Close panel", onclick: panel.close }, "Close") : null),
        h("div.panel-body", {}, panel.body))
      : h("div.brand", {}, about);

    root.replaceChildren(h("main.shell", { class: `${panel ? "open" : ""} ${panel?.full ? "full" : ""}` },
      h("header.ribbon", {}, h("h1", {}, mode ?? NAME), status,
        back && !panel?.full ? h("button.leave", { type: "button", "data-item": "back", onclick: back }, "Back") : null),
      slot,
      panel?.full ? null : h("nav.menu", { "aria-label": mode ?? "Main menu" }, h("ul", {}, items.map(item)))));
    const moved = was && key !== shown, from = was?.panel ?? { "Free Duel": "free", Campaign: "campaign" }[was?.mode];
    shown = key;
    was = { mode, panel: panel?.key };
    for (const list of root.querySelectorAll("[data-list]")) list.scrollTop = places.get(list.dataset.list) ?? 0;
    // The keyboard follows: into a panel that opens, and back to the button it came from when one closes.
    const button = (id) => root.querySelector(`[data-item="${id}"]:not(:disabled)`);
    const to = moved ? (panel ? root.querySelector(".panel") : button(from) ?? root.querySelector(".menu button:not(:disabled)")) : focused ? button(focused) : null;
    to?.focus({ preventScroll: true });
  };
  // Closes the panel, or leaves the menu for the one before it. False on the main menu with nothing open.
  show.back = () => { if (!close || !root.querySelector("main.shell")) return false; close(); return true; };
  return show;
}
