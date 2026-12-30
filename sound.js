// Sound effects. duel-ui.js says what happened by naming a sound; nothing here knows about the duel.
// The files are linked from the EDOPro sound pack, at one fixed commit, and are not part of this repository.
// README.md credits their authors. Without them, offline or in a viewer that blocks them, the game is silent.
const BASE = "https://raw.githubusercontent.com/Lahrenheit/EDOPRO-Soundpack/aefb1503cf855436acd9e1ba3b7ad187b048cee2/";

// Each file's volume. They were recorded at very different levels.
export const SOUNDS = {
  draw: 0.8, set: 0.6, summon: 0.8, specialsummon: 0.8, flip: 1, activate: 0.45, equip: 0.5,
  attack: 0.8, directattack: 0.5, damage: 0.3, gainlp: 0.6, destroyed: 0.3, banished: 0.6, token: 0.35, shuffle: 0.8,
  addcounter: 0.5, removecounter: 0.5, coinflip: 0.8, diceroll: 0.9, nextturn: 0.3, phase: 0.5,
};

let context = null; // one for the whole page, made on the first sound, which follows a click
const loaded = new Map(); // name -> a promise of the decoded file, or of null when it can't be had

function load(name) {
  if (!loaded.has(name)) loaded.set(name, fetch(`${BASE}${name}.wav`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
    .then((bytes) => context.decodeAudioData(bytes))
    .then((buffer) => (loaded.get(name).buffer = buffer))
    .catch(() => { loaded.delete(name); return null; })); // try again next time
  return loaded.get(name);
}

export function createSounds(settings) {
  const ready = () => {
    if (!settings.sound || !window.AudioContext) return false;
    context ??= new AudioContext();
    if (context.state === "suspended") context.resume().catch(() => {});
    return true;
  };
  return {
    // Fetches every file ahead of time, so that the first of each isn't missed.
    preload() { if (ready()) Object.keys(SOUNDS).forEach(load); },
    // A file that hasn't arrived is skipped: a late sound would belong to something else.
    play(name) {
      if (!ready()) return;
      const buffer = loaded.get(name)?.buffer;
      if (!buffer) { load(name); return; }
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = SOUNDS[name];
      source.connect(gain).connect(context.destination);
      source.start();
    },
  };
}
