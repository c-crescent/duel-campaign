// The game's own icons for what a card can do, drawn on a 24 by 24 grid. `line` is stroked, `fill` is filled.
const TWO_OFFERINGS = "M6.5 15.6l2.9 2.9-2.9 2.9-2.9-2.9zM17.5 15.6l2.9 2.9-2.9 2.9-2.9-2.9z";
const ICONS = {
  summon: { line: "M7.5 9.5H6V21h12V9.5h-1.5M12 16.5V3M7.8 7.2L12 3l4.2 4.2" },                       // a card rising from its zone
  tribute: { line: "M12 15V3M7.5 7.5L12 3l4.5 4.5", fill: TWO_OFFERINGS },                            // the same, over two offerings
  special: { fill: "M12 3.5l2.3 6.2 6.2 2.3-6.2 2.3L12 20.5l-2.3-6.2L3.5 12l6.2-2.3z", line: "M19 2.5v4M17 4.5h4M5 17.5v4M3 19.5h4" }, // a flash of light
  setMonster: { line: "M2.5 6h19v12h-19z", fill: "M12 8.8c2.6 0 4.2 1.4 4.2 3.2s-1.6 3.2-4.2 3.2-4.2-1.4-4.2-3.2 1.6-3.2 4.2-3.2z" }, // a card back, sideways
  tributeSet: { line: "M3 3h18v10H3z", fill: `M12 5.6c2 0 3.2 1 3.2 2.4s-1.2 2.4-3.2 2.4-3.2-1-3.2-2.4 1.2-2.4 3.2-2.4z${TWO_OFFERINGS}` },
  set: { line: "M6 2.5h12v19H6z", fill: "M12 7.8c1.8 0 3.2 1.6 3.2 4.2s-1.4 4.2-3.2 4.2-3.2-1.6-3.2-4.2 1.4-4.2 3.2-4.2z" },           // a card back
  activate: { fill: "M14 1.8L4.8 13.6h5.9L9.2 22.2 19.2 9.8h-6.4z" },                                 // a bolt
  attack: { line: "M20.8 3.2l-1.2 5L10 17.8 6.2 14l9.6-9.6zM4.6 12.4l7 7M7.6 16.4l-4.4 4.4" },        // a sword
  defend: { line: "M12 2.5l8 2.8v6.2c0 5-3.3 8.2-8 10-4.7-1.8-8-5-8-10V5.3zM12 7v9.5M8 11h8" },       // a shield
  flip: { line: "M8 9.5h8V21H8zM3.5 9.5A9 9 0 0 1 20 7.5M20.5 2.8v5h-5" },                            // a card turning over
  look: { line: "M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM14.8 14.8L21 21" },                        // a magnifying glass
  cancel: { line: "M6 6l12 12M18 6L6 18" },
};
export function icon(name) {
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("class", "icon"); svg.setAttribute("aria-hidden", "true");
  for (const [kind, d] of Object.entries(ICONS[name])) {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", d); path.setAttribute("class", kind);
    svg.append(path);
  }
  return svg;
}
