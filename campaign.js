// Campaign rules: save data, currency, packs, unlocks and deck legality. No interface code.
export const SPECIAL_SIZE = 3, SPECIAL_AFTER = 4;
export const PACK_PRICE = 100, PACK_SIZE = 9, START_DP = 400, LOSS_DP = 100, STARTER_PRICE = 400, STRUCTURE_PRICE = 800;
// How each kind of pack is made up and what it costs, after the real ones. A pack without `fixed` is commons and one
// last card, a Rare or better by the chances in `slots`. Every price is above what a pack's cards can be turned back into.
export const PACK_FORMATS = {
  booster: { size: PACK_SIZE, price: PACK_PRICE },
  retro: { size: 9, price: 100 },
  reprint: { size: 12, price: 130 },
  duelist: { size: 5, price: 60, slots: { super: 0.2, ultra: 0.07 } },
  hidden: { size: 5, price: 400, fixed: { super: 4, secret: 1 } },
  premium: { size: 5, price: 500, fixed: { super: 3, secret: 2 } },
  gold: { size: 25, price: 400, fixed: { common: 22, ultra: 3 } },
};
// For debugging: a save with `infinite` set pays for anything and its DP stays as it is. INFINITE_PACKS is how many
// packs it can buy at once, since its DP sets no limit.
export const INFINITE_PACKS = 99;
export const canPay = (s, price) => Boolean(s.infinite) || s.dp >= price;
const pay = (s, price) => { if (!s.infinite) s.dp -= price; };
export const formatOf = (pack) => PACK_FORMATS[pack.format ?? "booster"];
// The boosters, then the other packs. A special pack is in neither.
export const allPacks = (data) => [...data.packs, ...data.otherPacks];
// The shop's groups of packs, by format. In each, the packs stand in the order they open.
const PACK_GROUPS = [["Booster packs", ["booster"]], ["Duelist Packs", ["duelist"]], ["Reprint sets", ["reprint", "retro", "gold"]],
  ["Premium Packs", ["premium"]], ["Hidden Arsenal", ["hidden"]]];
export const packGroups = (data, era) => PACK_GROUPS.map(([label, formats]) => [label, allPacks(data)
  .filter((p) => p.era === era && formats.includes(p.format ?? "booster")).sort((a, b) => a.after - b.after)]).filter(([, packs]) => packs.length);
// A boss beaten over a match pays this many of its repeat rewards on top of what one won duel pays.
export const MATCH_BONUS = 2;
// A won match also brings this many cards, on top of what a won duel brings.
export const MATCH_CARDS = 10;
export const DECK_MIN = 40, DECK_MAX = 60, EXTRA_MAX = 15, SIDE_MAX = 15;
export const DECKS_MAX = 20, NAME_MAX = 24;

// Rarity tiers. `slot` is the chance that a pack's last card is this tier.
export const TIERS = {
  common: { label: "Common", sell: 5, buy: 25 },
  rare: { label: "Rare", sell: 15, buy: 80, slot: 0.72 },
  super: { label: "Super Rare", sell: 40, buy: 200, slot: 0.17 },
  ultra: { label: "Ultra Rare", sell: 80, buy: 350, slot: 0.08 },
  secret: { label: "Secret Rare", sell: 150, buy: 600, slot: 0.03 },
};
export const tierOf = (rarity) => /Secret|Ghost/.test(rarity) ? "secret" : /Ultra|Ultimate|Gold/.test(rarity) ? "ultra"
  : /Super Rare/.test(rarity) ? "super" : rarity === "Rare" ? "rare" : "common"; // short prints count as commons

// `set` is the starter or structure deck the campaign begins with. A structure deck comes with every copy.
export const newSave = (data, set) => {
  const structure = data.structures.find((d) => d.set === set);
  const deck = emptyDeck(structure?.title ?? set.replace("Starter Deck: ", ""));
  const s = { version: 2, dp: START_DP, owned: {}, decks: [deck], active: 0, wins: {}, losses: 0, packsOpened: 0, starters: [set] };
  for (const id of structure?.cards ?? data.sets[set].map((c) => c.id)) {
    s.owned[id] = (s.owned[id] ?? 0) + 1;
    deck[isExtra(data, id) ? "extra" : "main"].push(id);
  }
  return s;
};

// ---- Decks: several, each with a name and a ban list. The decks share the collection ------------
// `list` is the key of a ban list, or null to follow the list of the next opponent.
const emptyDeck = (name) => ({ name, list: null, main: [], extra: [], side: [] });
// The deck the player duels with.
export const activeDeck = (s) => s.decks[s.active];
const freeName = (s, start) => {
  let name = start;
  for (let n = 2; s.decks.some((d) => d.name === name); n++) name = `${start.slice(0, NAME_MAX - ` ${n}`.length)} ${n}`;
  return name;
};
// Adds an empty deck, or a copy of deck `from`, and returns its place. Null when there is no room for more.
export function addDeck(s, from = null) {
  if (s.decks.length >= DECKS_MAX) return null;
  const source = from === null ? null : s.decks[from];
  const deck = source ? { name: freeName(s, source.name), list: source.list, main: [...source.main], extra: [...source.extra], side: [...source.side] }
    : emptyDeck(freeName(s, "New deck"));
  return s.decks.push(deck) - 1;
}
export function renameDeck(s, i, name) {
  const to = name.trim().slice(0, NAME_MAX);
  if (!to || s.decks.some((d, j) => j !== i && d.name === to)) return false;
  s.decks[i].name = to;
  return true;
}
// The last deck can't be deleted. The player goes on duelling with the same deck, or with the first if that one went.
export function deleteDeck(s, i) {
  if (s.decks.length < 2 || !s.decks[i]) return false;
  s.decks.splice(i, 1);
  if (i === s.active) s.active = 0;
  else if (i < s.active) s.active--;
  return true;
}
export const isExtra = (data, id) => (data.cards[id].type & (0x40 | 0x2000)) !== 0; // Fusion and Synchro Monsters
// How many cards of each super type a list holds. A Fusion or Synchro Monster counts as that, not as a Monster.
export function typeCounts(data, ids) {
  const counts = { monster: 0, spell: 0, trap: 0, fusion: 0, synchro: 0 };
  for (const id of ids) {
    const type = data.cards[id].type;
    counts[type & 2 ? "spell" : type & 4 ? "trap" : type & 0x40 ? "fusion" : type & 0x2000 ? "synchro" : "monster"]++;
  }
  return counts;
}
export const beaten = (data, s) => data.opponents.filter((o) => s.wins[o.id]).length;
// A tier opens once every opponent below it is beaten. A beaten boss also counts everything before it as passed, so
// opponents added since don't stand in the way. `kept` holds what a save from a smaller campaign had open (parseSave).
function ladder(data, s) {
  const gate = Math.max(0, ...data.opponents.filter((o) => o.bestOf && s.wins[o.id]).map((o) => o.tier));
  const kept = data.opponents.find((o) => o.id === s.kept?.opponent)?.tier ?? 0;
  const passed = (o) => Boolean(s.wins[o.id]) || o.tier <= gate;
  const open = (o) => Boolean(s.wins[o.id]) || o.tier <= kept || data.opponents.every((x) => x.tier >= o.tier || passed(x));
  return { gate, kept, passed, open };
}
// How far up the ladder a save is, as a number of opponents. Packs open by it.
const reached = (data, s) => Math.max(s.kept?.reached ?? 0, data.opponents.filter(ladder(data, s).passed).length);
export const packOpen = (data, s, pack) => reached(data, s) >= pack.after;
export const opponentOpen = (data, s, o) => ladder(data, s).open(o);
// How many opponents still have to be beaten before this one opens.
export function stillToBeat(data, s, o) {
  const { passed } = ladder(data, s);
  return data.opponents.filter((x) => x.tier < o.tier && !passed(x)).length;
}
// The opponent to beat next. One added to a checkpoint whose boss the player has already reached doesn't count.
export function nextOpponent(data, s) {
  const { gate, kept } = ladder(data, s);
  const reachedBoss = (o) => data.opponents.find((b) => b.bestOf && b.era === o.era && b.checkpoint === o.checkpoint)?.tier <= Math.max(gate, kept);
  return data.opponents.find((o) => !s.wins[o.id] && !(o.added && reachedBoss(o)));
}

// Saves of version 1 were made when a checkpoint had four opponents before its boss, and a tier opened once it was no
// higher than the furthest one beaten, or everything below it was beaten or passed. What that had open stays open.
function keep(data, s) {
  const old = data.opponents.filter((o) => !o.added), won = old.filter((o) => s.wins[o.id]);
  if (!won.length) return;
  const mark = Math.max(...won.map((o) => o.tier)), gate = Math.max(0, ...won.filter((o) => o.bestOf).map((o) => o.tier));
  const passed = (o) => s.wins[o.id] || o.tier < mark || o.tier <= gate;
  const open = old.filter((o) => o.tier <= mark || old.every((x) => x.tier >= o.tier || passed(x)));
  // Pack counts doubled with the number of opponents.
  s.kept = { opponent: open.reduce((a, o) => (o.tier > a.tier ? o : a)).id, reached: 2 * old.filter(passed).length };
}

export function openPack(data, s, pack, rand) {
  const { size, price, fixed, slots } = formatOf(pack);
  if (!canPay(s, price) || !packOpen(data, s, pack)) return null;
  const byTier = {};
  for (const c of data.sets[pack.set]) (byTier[tierOf(c.rarity)] ??= []).push(c);
  const pulls = [];
  // `n` different cards of one tier. Short prints turn up half as often as other commons.
  const draw = (tier, n) => {
    if ((byTier[tier]?.length ?? 0) < n) throw new Error(`${pack.set} has too few ${TIERS[tier].label.toLowerCase()}s for a pack`);
    const pool = tier === "common" ? byTier[tier].flatMap((c) => (/Short/.test(c.rarity) ? [c] : [c, c])) : byTier[tier];
    for (let got = 0; got < n;) {
      const c = pool[Math.floor(rand() * pool.length)];
      if (!pulls.includes(c)) { pulls.push(c); got++; }
    }
  };
  if (fixed) for (const [tier, n] of Object.entries(fixed)) draw(tier, n);
  else {
    draw("common", size - 1);
    let r = rand(), tier = "rare";
    for (const t of ["secret", "ultra", "super"]) {
      const chance = slots ? slots[t] ?? 0 : TIERS[t].slot;
      if (r < chance) { tier = t; break; }
      r -= chance;
    }
    // Not every set has every rarity: take the next one down.
    const order = ["secret", "ultra", "super", "rare", "common"];
    tier = order.slice(order.indexOf(tier)).find((t) => byTier[t]);
    pulls.push(byTier[tier][Math.floor(rand() * byTier[tier].length)]);
  }
  pay(s, price); s.packsOpened++;
  return pulls.map((c) => {
    const isNew = !s.owned[c.id];
    s.owned[c.id] = (s.owned[c.id] ?? 0) + 1;
    return { id: c.id, tier: tierOf(c.rarity), isNew };
  });
}
// How many of a pack the player can buy now. A special pack also runs out of cards.
export function packsAffordable(data, s, pack) {
  const n = s.infinite ? INFINITE_PACKS : Math.floor(s.dp / formatOf(pack).price);
  if (pack.code) return packOpen(data, s, pack) ? n : 0;
  const left = data.extras[pack.era].special.filter((id) => !s.owned[id]).length;
  return specialOpen(data, s, pack.era) ? Math.min(n, Math.ceil(left / SPECIAL_SIZE)) : 0;
}
// Opens several packs at once. Each card comes back once, with how many copies of it turned up.
// Special pack cards have no rarity. Returns null, and buys nothing, if the player can't have that many.
export function buyPacks(data, s, pack, count, rand) {
  if (!Number.isInteger(count) || count < 1 || count > packsAffordable(data, s, pack)) return null;
  const got = new Map();
  for (let i = 0; i < count; i++) {
    const pulls = pack.code ? openPack(data, s, pack, rand) : openSpecial(data, s, pack.era, rand).map((id) => ({ id, tier: null, isNew: true }));
    for (const p of pulls) {
      // The same card can have two rarities in a set; the higher one is shown.
      const seen = got.get(p.id), rank = (t) => Object.keys(TIERS).indexOf(t);
      if (!seen) got.set(p.id, { ...p, copies: 1 });
      else { seen.copies++; if (rank(p.tier) > rank(seen.tier)) seen.tier = p.tier; }
    }
  }
  return [...got.values()];
}
// Picks cards from a list, ones the player lacks first, and adds them to the collection.
function grant(s, list, n, rand) {
  const fresh = list.filter((id) => !s.owned[id]), pulls = [];
  while (pulls.length < n && fresh.length) pulls.push(...fresh.splice(Math.floor(rand() * fresh.length), 1));
  for (const id of pulls) s.owned[id] = 1;
  return pulls;
}
export const ERAS = { 1: "Duel Monsters", 2: "GX", 3: "5D's" };
// An era opens once every opponent before it is beaten.
export const eraOpen = (data, s, era) => opponentOpen(data, s, data.opponents.find((o) => o.era === era));
export const extrasOf = (data, era) => Object.values(data.extras[era]).flat();
export const allExtras = (data) => Object.keys(data.extras).flatMap((era) => extrasOf(data, era));
// Each era has a special pack with the cards that no pack or deck in the shop holds and that winning doesn't give. It runs out: you never get one twice.
export const specialOpen = (data, s, era) => eraOpen(data, s, era) && reached(data, s) >= data.opponents.filter((o) => o.era < era).length + SPECIAL_AFTER;
export function openSpecial(data, s, era, rand) {
  const list = data.extras[era].special;
  if (!canPay(s, PACK_PRICE) || !specialOpen(data, s, era) || list.every((id) => s.owned[id])) return null;
  pay(s, PACK_PRICE); s.packsOpened++;
  return grant(s, list, SPECIAL_SIZE, rand);
}
// Cards a won duel brings, on top of DP, from the opponent's era: one tournament card each time, promos for a first
// win over someone, and everything left of the promos and prize cards for first beating the era's last opponent.
// The final reward is one of the last era's prizes. A first win always brings FIRST_WIN_CARDS: once the promos or
// tournament cards run out, any card of the era the player lacks makes up the number, except the prizes. A won match
// adds MATCH_CARDS of those.
const FIRST_WIN_CARDS = 3, TOKEN = 0x4000;
// The same cards by what brings them, so the result can say why: `win` for the duel, `match` for winning a match, and
// `chapter` for first beating the era's last opponent.
export function wonCards(data, s, opponent, first, rand, match = false) {
  const from = data.extras[opponent.era], era = data.opponents.filter((o) => o.era === opponent.era);
  const win = grant(s, from.tournament, 1, rand), out = { win, match: [], chapter: [] };
  const other = (n) => {
    const rest = Object.values(data.cards).filter((c) => c.era === opponent.era && !(c.type & TOKEN) && !from.prize.includes(c.id));
    return grant(s, rest.map((c) => c.id), n, rand);
  };
  const boss = first && opponent === era.at(-1);
  if (first) {
    const promos = grant(s, from.promo, boss ? from.promo.length : Math.ceil(from.promo.length / era.length), rand);
    (boss ? out.chapter : win).push(...promos);
    const short = FIRST_WIN_CARDS - win.length - out.chapter.length;
    if (short > 0) win.push(...other(short));
  }
  if (match) out.match = other(MATCH_CARDS);
  if (boss) out.chapter.push(...grant(s, from.prize, from.prize.length, rand));
  return out;
}
export const winCards = (...args) => Object.values(wonCards(...args)).flat();
// A deck is bought once. `starters` holds the sets of the decks a save has, structure decks among them.
function buyDeck(s, set, ids, price) {
  if (!canPay(s, price) || s.starters.includes(set)) return false;
  pay(s, price); s.starters.push(set);
  for (const id of ids) s.owned[id] = (s.owned[id] ?? 0) + 1;
  return true;
}
// A later starter deck is sold from its checkpoint on, like a structure deck. The others are always for sale.
export const starterOpen = (data, s, name) => { const later = data.laterStarters.find((d) => d.set === name); return !later || structureOpen(data, s, later); };
export const buyStarter = (data, s, name) => starterOpen(data, s, name) && buyDeck(s, name, data.sets[name].map((c) => c.id), STARTER_PRICE);
// The opponent to beat before a structure deck or later starter deck is sold: the boss of its checkpoint.
export const gateOf = (data, deck) => data.opponents.find((o) => o.bestOf && o.era === deck.after[0] && o.checkpoint === deck.after[1]);
export const structureOpen = (data, s, deck) => Boolean(ladder(data, s).passed(gateOf(data, deck)));
export const buyStructure = (data, s, deck) => structureOpen(data, s, deck) && buyDeck(s, deck.set, deck.cards, STRUCTURE_PRICE);

// Cheapest tier a card appears in, across the sets open to the player.
export function cardTier(data, s, id) {
  return cheapest(printsIn(data, [...s.starters, ...allPacks(data).filter((p) => packOpen(data, s, p)).map((p) => p.set)], id));
}
const printsIn = (data, sets, id) => sets.flatMap((set) => data.sets[set].filter((c) => c.id === id).map((c) => c.rarity));
const cheapest = (rarities) => Object.keys(TIERS).find((t) => rarities.some((r) => tierOf(r) === t)) ?? null;
// The badge for a card won in a duel, which no open set may hold: the cheapest rarity it was ever printed in.
// "Promo" means the set lists record no rarity, and the few cards with nothing else are its rarest.
export const wonTier = (data, id) => cheapest(printsIn(data, Object.keys(data.sets), id).filter((r) => r !== "Promo")) ?? "secret";
export function buyCard(data, s, id) {
  const tier = cardTier(data, s, id);
  if (!tier || !canPay(s, TIERS[tier].buy)) return false;
  pay(s, TIERS[tier].buy); s.owned[id] = (s.owned[id] ?? 0) + 1;
  return true;
}
// Copies of a card anywhere in a deck. The Side Deck sits out of duels, but its cards count towards the limit.
export const inDeck = (s, id, deck = activeDeck(s)) => [...deck.main, ...deck.extra, ...(deck.side ?? [])].filter((x) => x === id).length;
// Three copies of a card is as many as a player keeps: each one past that is turned into DP, at its rarity's price.
// The screens call this wherever cards arrive, and on a save from before it was so. Returns what was turned.
export const KEEP = 3;
export function convertExtras(data, s) {
  const out = { count: 0, dp: 0, cards: [] };
  for (const id of Object.keys(s.owned).map(Number)) {
    const copies = s.owned[id] - KEEP;
    if (!(copies > 0)) continue;
    s.owned[id] = KEEP;
    out.cards.push({ id, copies });
    out.count += copies; out.dp += copies * TIERS[cardTier(data, s, id) ?? "common"].sell;
  }
  s.dp += out.dp;
  return out;
}

// ---- Ban lists: a duel follows the list of the opponent's checkpoint, on both sides --------------
export const listOf = (data, { era, checkpoint }) => data.lists.find((l) => l.era === era && l.checkpoint === checkpoint);
export const nextList = (data, s) => listOf(data, nextOpponent(data, s) ?? data.opponents.at(-1));
// The lists of the checkpoints the player has reached.
export const openLists = (data, s) => data.lists.filter((l) => data.opponents.some((o) => listOf(data, o) === l && opponentOpen(data, s, o)));
export const listKey = (list) => `${list.era}-${list.checkpoint}`;
// The list a deck is built to: the one the player gave it, otherwise the next opponent's.
export const deckList = (data, s, deck = activeDeck(s)) => data.lists.find((l) => listKey(l) === deck.list) ?? nextList(data, s);
export const limitOn = (data, list, id) => Math.min(list.limits[id] ?? 3, data.cards[id].limit);
// The cards a deck has too many of under a list, and how many to take out. The Side Deck counts.
export function listBreaks(data, list, deck) {
  const count = new Map();
  for (const id of [...deck.main, ...deck.extra, ...(deck.side ?? [])]) count.set(id, (count.get(id) ?? 0) + 1);
  return [...count].flatMap(([id, n]) => (n > limitOn(data, list, id) ? [{ id, limit: limitOn(data, list, id), remove: n - limitOn(data, list, id) }] : []));
}

// What is wrong with a deck wherever it duels. listBreaks says what one checkpoint's list adds to that.
export function deckProblems(data, s, deck = activeDeck(s)) {
  const out = [], n = deck.main.length;
  if (n < DECK_MIN) out.push(`Add ${DECK_MIN - n} more card${DECK_MIN - n === 1 ? "" : "s"} (minimum ${DECK_MIN})`);
  if (n > DECK_MAX) out.push(`Remove ${n - DECK_MAX} (maximum ${DECK_MAX})`);
  if (deck.extra.length > EXTRA_MAX) out.push(`Remove ${deck.extra.length - EXTRA_MAX} from the Extra Deck (maximum ${EXTRA_MAX})`);
  const side = deck.side ?? [];
  if (side.length > SIDE_MAX) out.push(`Remove ${side.length - SIDE_MAX} from the Side Deck (maximum ${SIDE_MAX})`);
  const count = {};
  for (const id of [...deck.main, ...deck.extra, ...side]) count[id] = (count[id] ?? 0) + 1;
  for (const [id, k] of Object.entries(count)) {
    if (k > data.cards[id].limit) out.push(`${data.cards[id].name}: limit is ${data.cards[id].limit}`);
    if (k > (s.owned[id] ?? 0)) out.push(`${data.cards[id].name}: you own ${s.owned[id] ?? 0}`);
  }
  return out;
}
// ---- Prestige: once every opponent is beaten, the campaign can be started over for more DP ------
// Each level adds this share to the DP duels pay. Extra copies pay no more, or packs could turn a profit.
export const PRESTIGE_PERCENT = 10;
export const prestigeOf = (s) => s.prestige ?? 0;
// What a duel that pays `dp` pays this save.
export const duelDp = (s, dp) => Math.round(dp * (100 + PRESTIGE_PERCENT * prestigeOf(s)) / 100);
export const canPrestige = (data, s) => beaten(data, s) === data.opponents.length;
// Clears the wins, so opponents and the shop lock again. Cards, decks, DP and what was bought stay. Decks go back to
// following the next opponent's ban list.
export function prestige(data, s) {
  if (!canPrestige(data, s)) return false;
  s.prestige = prestigeOf(s) + 1;
  s.wins = {};
  delete s.kept;
  for (const deck of s.decks) deck.list = null;
  return true;
}
// `match` says the result is that of a match, not of one duel.
export function recordDuel(s, opponent, won, match = false) {
  const first = won && !s.wins[opponent.id];
  const dp = duelDp(s, won ? (first ? opponent.first : opponent.repeat) + (match ? MATCH_BONUS * opponent.repeat : 0) : LOSS_DP);
  if (won) s.wins[opponent.id] = (s.wins[opponent.id] ?? 0) + 1; else s.losses++;
  s.dp += dp;
  return { first, dp };
}
// How much of a set the player has, or of everything the campaign sells so far.
export function progress(data, s, set) {
  const sets = set ? [set] : [...data.starters, ...[...data.laterStarters, ...allPacks(data), ...data.structures].map((x) => x.set)];
  const ids = [...new Set([...sets.flatMap((name) => data.sets[name].map((c) => c.id)), ...(set ? [] : allExtras(data))])];
  return { have: ids.filter((id) => s.owned[id]).length, total: ids.length };
}
// ---- Searching by name ------------------------------------------------------------------------
const spelled = (name) => name.toLowerCase().normalize("NFD").replace(/[^a-z0-9 -]/g, "");
// The fewest slips (a letter added, dropped, wrong or swapped) that turn `typed` into the start of `word`.
function slips(typed, word) {
  let before = null, row = [...Array(word.length + 1).keys()];
  for (let i = 1; i <= typed.length; i++) {
    const next = [i];
    for (let j = 1; j <= word.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (typed[i - 1] !== word[j - 1]));
      if (i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    [before, row] = [row, next];
  }
  return Math.min(...row);
}
// The cards whose names match what was typed, the closest first. Each typed word has to be somewhere in the name; a
// word of three letters or more may have one slip, and of eight or more two.
export function findCards(data, text) {
  const words = spelled(text).split(/[ -]+/).filter(Boolean), typed = words.join("");
  if (!typed) return [];
  const found = [];
  for (const { id, name } of Object.values(data.cards)) {
    const plain = spelled(name), joined = plain.replace(/[ -]/g, ""), parts = [...plain.split(" "), ...plain.split(/[ -]/)].map((w) => w.replaceAll("-", ""));
    let off = 0;
    for (const word of words) {
      if (joined.includes(word)) continue;
      const slack = word.length > 7 ? 2 : word.length > 2 ? 1 : 0, least = Math.min(...parts.map((part) => slips(word, part)));
      off += least > slack ? Infinity : least;
    }
    if (off < Infinity) found.push({ id, name, off, rank: joined === typed ? 0 : joined.startsWith(typed) ? 1 : 2 });
  }
  return found.sort((a, b) => a.rank - b.rank || a.off - b.off || a.name.length - b.name.length || a.name.localeCompare(b.name)).map((c) => c.id);
}
// ---- Matches: a boss can also be played over several games --------------------------------------
// `wins` holds the player's games, then the opponent's. A drawn or broken game counts for neither.
export const newMatch = (bestOf) => ({ need: Math.floor(bestOf / 2) + 1, wins: [0, 0], game: 1, winner: null, last: null });
// `result` is a duel's: "win", "loss", "draw" or anything else. A card that wins the whole match does so at once.
export function recordGame(match, result, matchKill = false) {
  const side = result === "win" ? 0 : result === "loss" ? 1 : null;
  if (side !== null) match.wins[side] = matchKill ? match.need : match.wins[side] + 1;
  if (side !== null && match.wins[side] >= match.need) match.winner = side ? "loss" : "win";
  match.last = result;
  match.game++;
  return match;
}
// Who goes first in the next game: the player who lost the last one chooses. Returns "you" when the player is to
// choose, false when the opponent has chosen to go first, and nothing when chance decides.
export const whoChooses = (match) => (match.last === "loss" ? "you" : match.last === "win" ? false : undefined);

// Side decking moves cards between the deck and the Side Deck. These return new decks.
export function moveSide(data, deck, from, id) {
  const to = from === "side" ? (isExtra(data, id) ? "extra" : "main") : "side", at = deck[from].lastIndexOf(id);
  if (at < 0) return deck;
  return { ...deck, [from]: deck[from].toSpliced(at, 1), [to]: [...deck[to], id] };
}
// Cards are swapped one for one: how many each pile is short of, or over, what it started the match with.
export const sideBalance = (before, now) => ({ main: now.main.length - before.main.length, extra: now.extra.length - before.extra.length });
// An opponent's hand-written swap, made from the second game on.
export function swapSide(data, deck, swap) {
  let out = { main: deck.main, extra: deck.extra, side: deck.side ?? [] };
  if (!swap) return out;
  for (const id of swap.out) out = moveSide(data, out, isExtra(data, id) ? "extra" : "main", id);
  for (const id of swap.in) out = moveSide(data, out, "side", id);
  return out;
}

// Rejects damaged or hand-edited files instead of crashing later.
export function parseSave(data, text) {
  const s = JSON.parse(text);
  if (s?.deck && !s.decks) { // saves from before there were several decks
    s.decks = [{ name: "Deck 1", list: null, ...s.deck }];
    s.active = 0;
    delete s.deck;
    s.decks[0].side ??= []; // and from before the Side Deck
  }
  // Cards that have changed number since the save was made. A save too damaged for this fails the checks below.
  for (const [old, id] of Object.entries(data.renumbered)) {
    if (s?.owned?.[old] !== undefined) { s.owned[id] = (s.owned[id] ?? 0) + s.owned[old]; delete s.owned[old]; }
    for (const deck of Array.isArray(s?.decks) ? s.decks : []) for (const part of ["main", "extra", "side"])
      if (Array.isArray(deck?.[part])) deck[part] = deck[part].map((x) => (x === +old ? id : x));
  }
  const sound = (d) => typeof d?.name === "string" && (d.list === null || typeof d.list === "string")
    && [d.main, d.extra, d.side].every((pile) => Array.isArray(pile) && pile.every((id) => data.cards[id]));
  const ok = (s?.version === 1 || s?.version === 2) && Number.isFinite(s.dp) && s.owned && Array.isArray(s.decks) && s.decks.every(sound) && s.decks[s.active]
    && s.wins && (s.prestige === undefined || (Number.isInteger(s.prestige) && s.prestige >= 0)) && Array.isArray(s.starters) && Object.keys(s.owned).every((id) => data.cards[id]);
  if (!ok) throw new Error("That file isn't a save from this game.");
  if (s.version === 1) { keep(data, s); s.version = 2; }
  return s;
}

// ---- Storage: every card owned, with the copies that are not in the deck, filtered and sorted --
const plainSpell = 0x10000 | 0x20000 | 0x40000 | 0x80000 | 0x80;
const has = (bit) => (type) => (type & bit) !== 0, lacks = (bits) => (type) => (type & bits) === 0;
// The kinds of each card type: monsters (1), Spells (2) and Traps (4).
export const KINDS = {
  1: { Normal: lacks(0x20 | 0x40 | 0x80 | 0x2000), Effect: has(0x20), Fusion: has(0x40), Ritual: has(0x80), Synchro: has(0x2000), Tuner: has(0x1000) },
  2: { Normal: lacks(plainSpell), "Quick-Play": has(0x10000), Continuous: has(0x20000), Equip: has(0x40000), Field: has(0x80000), Ritual: has(0x80) },
  4: { Normal: lacks(0x20000 | 0x100000), Continuous: has(0x20000), Counter: has(0x100000) },
};
export const SORTS = { type: "Card type", name: "Name", atk: "ATK", def: "DEF", level: "Level", copies: "Copies" };
export const NO_FILTERS = { search: "", type: 0, kind: "", attribute: 0, race: "", level: 0, sort: "type", reverse: false };

// Returns [id, copies] pairs; a card with every copy in the deck stays, with 0. `kind` is "<type bit>:<name in KINDS>". Attribute, race and level only match monsters.
export function storage(data, s, f = NO_FILTERS, deck = activeDeck(s)) {
  const [bit, kind] = f.kind.split(":"), words = f.search.trim().toLowerCase();
  const out = Object.keys(s.owned).map(Number).map((id) => [data.cards[id], Math.max(0, s.owned[id] - inDeck(s, id, deck))]).filter(([c, n]) => {
    if (!s.owned[c.id] || (f.type && !(c.type & f.type)) || (kind && !(c.type & +bit && KINDS[bit][kind](c.type)))) return false;
    if ((f.attribute || f.race || f.level) && !(c.type & 1)) return false;
    return (!f.attribute || (c.attribute & f.attribute) !== 0) && (!f.race || String(c.race) === f.race)
      && (!f.level || (c.level & 0xff) === f.level) && (c.name.toLowerCase().includes(words) || (words.length > 2 && c.desc.toLowerCase().includes(words)));
  });
  const group = (c) => (c.type & 1 ? (isExtra(data, c.id) ? 3 : 0) : c.type & 2 ? 1 : 2), name = (a, b) => a.name.localeCompare(b.name);
  const by = {
    type: (a, b) => group(a) - group(b) || b.atk - a.atk || name(a, b), name,
    atk: (a, b) => b.atk - a.atk || name(a, b), def: (a, b) => b.def - a.def || name(a, b),
    level: (a, b) => (b.level & 0xff) - (a.level & 0xff) || b.atk - a.atk || name(a, b),
  }, turn = f.reverse ? -1 : 1, byNumber = ["atk", "def", "level"].includes(f.sort);
  out.sort(([a, m], [b, n]) => (byNumber && (b.type & 1) - (a.type & 1)) // Spells and Traps have no numbers, so they stay last
    || turn * (f.sort === "copies" ? n - m || name(a, b) : by[f.sort](a, b)));
  return out.map(([c, n]) => [c.id, n]);
}
