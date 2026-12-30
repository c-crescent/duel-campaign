// The browser's Back button, and Android's back gesture, close what is open instead of leaving the game.
// `use` does that and says whether there was anything to close.
export function holdBack(use) {
  const hold = () => { try { if (!history.state?.held) history.pushState({ held: true }, ""); } catch { /* a viewer that keeps no history */ } };
  // Browsers skip history entries made without a press, so it is made on the player's own presses.
  addEventListener("click", hold, true);
  addEventListener("keydown", hold, true);
  addEventListener("popstate", () => { if (use()) hold(); else history.back(); });
}
