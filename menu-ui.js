// The menu screens: a menu pinned to the right, and the panel that slides in from the left beside it.
// The page itself never scrolls; a list marked with `data-list` does, and keeps its place when redrawn.
import { h } from "./card-ui.js";

export function createMenu(root) {
  let shown = "", close = null;
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && close && !document.querySelector("dialog[open]") && root.querySelector("main.shell")) { e.preventDefault(); close(); }
  });

  // `mode` names the menu in a ribbon (none on the main menu). `items` are [key, label, go, disabled].
  // `panel` is { key, title, body, close, full } or null. A full panel takes the menu's room too.
  return function show({ mode = null, status = null, items, back = null, panel = null, about = null }) {
    const key = panel ? `${mode}/${panel.key}` : `${mode}`;
    const places = new Map([...root.querySelectorAll("[data-list]")].map((l) => [l.dataset.list, l.scrollTop]));
    const focused = document.activeElement?.closest?.(".menu [data-item]")?.dataset.item;
    document.title = [panel?.title, mode, "Duel campaign"].filter(Boolean).join(" · ");
    close = panel?.close ?? back;

    const item = ([id, label, go, disabled], i) => h("li", {},
      h("button.item", { type: "button", "data-item": id, disabled, "aria-current": panel?.key === id ? "page" : undefined, onclick: go },
        h("span", {}, label)), h("span.number", { "aria-hidden": "true" }, String(i + 1).padStart(3, "0")));
    const slot = panel
      ? h("section.panel", { class: shown === key ? "" : "enter", "data-panel": panel.key, "aria-label": panel.title },
        h("header", {}, h("h1", {}, panel.title), panel.close ? h("button.plain", { type: "button", "aria-label": panel.full ? "Back" : "Close panel", onclick: panel.close }, panel.full ? "Back" : "Close") : null),
        h("div.panel-body", {}, panel.body))
      : h("div.brand", {}, h(mode ? "h1" : "h1.title", {}, mode ?? "Duel campaign"), about);

    root.replaceChildren(h("main.shell", { class: `${panel ? "open" : ""} ${panel?.full ? "full" : ""} ${mode ? "moded" : ""}` },
      mode ? h("header.ribbon", {}, h("b", {}, mode), status) : null,
      slot,
      panel?.full ? null : h("nav.menu", { "aria-label": mode ?? "Main menu" }, h("ul", {}, items.map(item)),
        back ? h("button.back", { type: "button", "data-item": "back", onclick: back }, "Back") : null)));
    shown = key;
    for (const list of root.querySelectorAll("[data-list]")) list.scrollTop = places.get(list.dataset.list) ?? 0;
    if (focused) root.querySelector(`.menu [data-item="${focused}"]`)?.focus({ preventScroll: true });
  };
}
