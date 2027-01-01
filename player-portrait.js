// The player's own portrait: an image they choose, cut square, made small and kept in this browser. It never leaves the device.
import { button, h } from "./card-ui.js";

const KEY = "ygo-campaign-portrait", SIZE = 256;
let chosen = null, kept = true;
try { const text = localStorage.getItem(KEY); if (/^data:image\/(webp|png);base64,/.test(text)) chosen = text; } catch { /* storage may be blocked */ }

// The image the player chose, or null.
export const playerPortrait = () => chosen;

function keep(url) {
  chosen = url;
  try { if (url) localStorage.setItem(KEY, url); else localStorage.removeItem(KEY); kept = true; } catch { kept = false; }
}

// The largest square in the image. In a tall one it sits near the top, where a face usually is.
async function squared(file) {
  const url = URL.createObjectURL(file), img = new Image();
  try {
    img.src = url;
    await img.decode();
    const { naturalWidth: w, naturalHeight: t } = img, side = Math.min(w, t), size = Math.min(SIZE, side);
    if (!side) throw new Error("the image has no size");
    const canvas = h("canvas", { width: size, height: size }), pen = canvas.getContext("2d");
    pen.imageSmoothingQuality = "high";
    pen.drawImage(img, (w - side) / 2, (t - side) * .2, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/webp", .9); // a browser that can't write WebP gives a PNG
  } finally { URL.revokeObjectURL(url); }
}

// What the settings panel offers for the portrait. `redraw` shows the panel again after a change.
export function portraitControls(redraw) {
  const note = h("p.quiet", { id: "portrait-note", "aria-live": "polite" }, !kept ? "This browser won't keep your portrait. It lasts until you close the game."
    : chosen ? "Shown by your life points in a duel. It stays on this device." : "Shown by your life points in a duel. Without one, your deck's strongest monster is.");
  const pick = h("input", { type: "file", id: "portrait-file", accept: "image/*", hidden: true, "aria-label": "Portrait image", onchange: async () => {
    const [file] = pick.files;
    if (!file) return;
    let url;
    try { url = await squared(file); } catch { pick.value = ""; note.textContent = "That file can't be opened as an image. Try a JPEG or PNG."; return; }
    keep(url);
    if (pick.isConnected) { redraw(); document.getElementById("portrait-pick")?.focus({ preventScroll: true }); }
  } });
  const choose = button(chosen ? "Change image" : "Upload image", () => pick.click());
  choose.id = "portrait-pick";
  return [h("div.your-portrait", {},
    chosen ? h("span.portrait", { "aria-hidden": "true" }, h("img.person", { src: chosen, alt: "" })) : null,
    h("div", {}, note, h("div.buttons", {}, choose, chosen ? button("Remove", () => { keep(null); redraw(); document.getElementById("portrait-pick")?.focus({ preventScroll: true }); }) : null)), pick)];
}
