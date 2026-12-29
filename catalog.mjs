// Turns yaml-yugi's card list into catalog.json: which sets hold which cards, at what rarity, and each card's picture.
const REGIONS = ["en", "na", "eu", "au"]; // the English print runs; early sets are listed by region
const PRIZES = "World Championship prize cards"; // some were never given a set number
// Set numbers yaml-yugi has no name for.
const NAMES = { WCPS: PRIZES, GBI: "Yu-Gi-Oh! The Sacred Cards game promotional cards", YMA: "Yu-Gi-Oh! manga promotional cards", VB5: "Video game promotional cards" };

// `pool` is card-pool.csv: every card, with the set numbers it was printed under before YF01.
// `numbered` names the sets whose lists the campaign already uses, taken from the modern English list.
export function makeCatalog(all, pool, numbered) {
  const byName = new Map(all.map((c) => [c.name.en, c])), byPasscode = new Map(all.filter((c) => c.password).map((c) => [c.password, c]));
  const sets = Object.fromEntries(numbered.map((s) => [s, {}])), products = {}, images = {};
  for (const c of all) for (const p of c.sets?.en ?? []) if (sets[p.set_name]) sets[p.set_name][c.name.en] ??= p.rarities?.[0] ?? "Common";

  const found = pool.map((card) => {
    const y = byName.get(card.name) ?? byPasscode.get(card.passcode);
    return { card, y, prints: REGIONS.flatMap((r) => y?.sets?.[r] ?? []) };
  });
  // Set numbers share a prefix within a set. Special and anniversary editions reuse it, so the shortest name wins.
  const nameOf = new Map(), codeName = new Map(), prefix = (number) => number.split("-")[0];
  for (const { prints } of found) for (const p of prints) {
    for (const [map, key] of [[nameOf, p.set_number], [codeName, prefix(p.set_number)]])
      if (!map.has(key) || p.set_name.length < map.get(key).length) map.set(key, p.set_name);
  }
  for (const { card, y, prints } of found) {
    const at = (set, rarity) => { (products[set] ??= {})[card.passcode] ??= rarity; };
    for (const number of card.prints) {
      const print = prints.find((p) => p.set_number === number);
      at(nameOf.get(number) ?? codeName.get(prefix(number)) ?? NAMES[prefix(number)] ?? `Set ${prefix(number)}`, print?.rarities?.[0] ?? "Promo");
    }
    if (!card.prints.length) at(PRIZES, "Secret Rare");
    // The same path YGOResources' manifest gives, without needing the manifest.
    const k = y?.konami_id;
    if (k) images[card.name] = `https://artworks-en-n.ygoresources.com/${Math.floor(k / 10000)}/${Math.floor(k / 100) % 100}/${k % 100}_1.png`;
  }
  return { sets, products, images };
}
