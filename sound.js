// Sound effects. The interface says what happened by naming a sound; nothing here knows about the game.
// The files are linked from the EDOPro sound pack, at one fixed commit, and are not part of this repository.
// README.md credits their authors. Without them, offline or in a viewer that blocks them, only the tunes play.
const BASE = "https://raw.githubusercontent.com/Lahrenheit/EDOPRO-Soundpack/aefb1503cf855436acd9e1ba3b7ad187b048cee2/";

// Each file's volume. They were recorded at very different levels.
export const SOUNDS = {
  draw: 0.8, set: 0.6, summon: 0.8, specialsummon: 0.8, flip: 1, activate: 0.45, equip: 0.5,
  attack: 0.8, directattack: 0.5, damage: 0.3, gainlp: 0.6, destroyed: 0.3, banished: 0.6, token: 0.35, shuffle: 0.8,
  addcounter: 0.5, removecounter: 0.5, coinflip: 0.8, diceroll: 0.9, nextturn: 0.3, phase: 0.5,
  chain: 0.5, info: 0.5, reveal: 0.7, question: 0.4, button: 0.4, menu: 0.4,
};
// How a duel ends, as a few notes made here: pitches in Hz, one after another, the last one held.
export const TUNES = {
  victory: [523, 659, 784, 1047],
  defeat: [392, 349, 311, 262],
  tie: [392, 392],
};
// What a press in the menus sounds like. These have a setting of their own.
const PRESSES = ["button", "menu"];
// Fetched as the page opens, so that the first press is heard.
const AT_ONCE = ["button", "menu", "set", "draw", "coinflip", "shuffle"];

let context = null, output = null; // one of each for the whole page, made on the first sound, which follows a click
const loaded = new Map(); // name -> a promise of the decoded file, or of null when it can't be had

function load(name) {
  if (!loaded.has(name)) loaded.set(name, fetch(`${BASE}${name}.wav`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
    .then((bytes) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes)) // needs no click first
    .then((buffer) => (loaded.get(name).buffer = buffer))
    .catch(() => { loaded.delete(name); return null; })); // try again next time
  return loaded.get(name);
}

function tune(notes) {
  notes.forEach((pitch, i) => {
    const at = context.currentTime + i * 0.16, long = i === notes.length - 1 ? 0.7 : 0.22;
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = pitch;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.18, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, at + long);
    oscillator.connect(gain).connect(output);
    oscillator.start(at);
    oscillator.stop(at + long);
  });
}

// `settings` holds `sound` (on or off), `volume` (0 to 100) and `buttons` (whether presses are heard).
export function createSounds(settings) {
  const on = () => settings.sound && settings.volume > 0;
  if (on() && window.OfflineAudioContext) AT_ONCE.forEach(load);
  const ready = () => {
    if (!on() || !window.AudioContext) return false;
    if (!context) { context = new AudioContext(); output = context.createGain(); output.connect(context.destination); }
    output.gain.value = (settings.volume / 100) ** 2; // squared, so that half way sounds about half as loud
    if (context.state === "suspended") context.resume().catch(() => {});
    return true;
  };
  return {
    // Fetches every file ahead of time, so that the first of each isn't missed.
    preload() { if (ready()) Object.keys(SOUNDS).forEach(load); },
    // A file that hasn't arrived is skipped: a late sound would belong to something else. No name, no sound.
    // `softer` scales the volume down.
    play(name, softer = 1) {
      if (!name || PRESSES.includes(name) && !settings.buttons || !ready()) return;
      if (TUNES[name]) return tune(TUNES[name]);
      const buffer = loaded.get(name)?.buffer;
      if (!buffer) { load(name); return; }
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = SOUNDS[name] * softer;
      source.connect(gain).connect(output);
      source.start();
    },
  };
}
