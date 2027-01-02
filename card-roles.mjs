// Works out what each Spell and Trap is for, so the CPU can judge cards it has never heard of.
// build-data.mjs writes the result to data.json as `role`; bot.js decides what to do with each role.
// The script usually says enough. For the cards where it doesn't, or misleads, add the name here.
export const byHand = {
  finisher: "Cannon Soldier|Catapult Turtle|Final Destiny|Card Destruction|Share the Pain|Cold Wave|Soul Release|Shield & Sword",
  shield: "Waboku|Scapegoat|Magical Hats",
  removal: "Tribute to The Doomed|Raigeki Break|Gravedigger Ghoul|Michizure|Phoenix Wing Wind Blast",
  // Cards that cost more than they bring unless the board is right. bot.js (worthIt) says when.
  bounce: "Compulsory Evacuation Device",
  pair: "Icarus Attack",
  pick: "Dark Armed Dragon",
  wipe: "Black Rose Dragon",
  backrow: "Breaker the Magical Warrior",
  burn: "Dark Strike Fighter",
  allIn: "Blackwing - Sirocco the Dawn",
  pump: "Blackwing - Kalut the Moon Shadow",
  // Gives up two monsters for 1000 life points.
  waste: "Hysteric Fairy",
  crossout: "Nobleman of Crossout",
  exterminate: "Nobleman of Extermination",
  removeTrap: "Remove Trap",
  megamorph: "Megamorph",
  // Monsters whose effects hurt their own side unless the board is right. bot.js (worthIt) says when.
  tribe: "Tribe-Infecting Virus",
  banisher: "Black Luster Soldier - Envoy of the Beginning|Chaos Sorcerer",
  wipeOthers: "Judgment Dragon",
  tributePump: "Elemental HERO Terra Firma",
  swap: "Amazoness Spellcaster",
  boost: "Fairy Meteor Crush",
  soulExchange: "Soul Exchange",
  offering: "Ultimate Offering",
  toonWorld: "Toon World",
  toDefense: "Block Attack|Book of Moon",
  toAttack: "Stop Defense",
  fusion: "Polymerization",
  sweep: "Burst Breath",
  search: "Last Will|Painful Choice|Elegant Egotist|Magical Labyrinth|Insect Imitation",
  hinder: "Insect Barrier|Mirror Wall|Swords of Revealing Light",
  minor: "The Inexperienced Spy|Ancient Telescope|Inspection|Disappear|Graverobber|Appropriate|Respect Play|Chain Energy|Toll|Gravekeeper's Servant|Forced Requisition|Robbin' Goblin|Ground Collapse|Gravity Bind|Messenger of Peace|Time Seal|Lightforce Sword|Skull Invitation|Solemn Wishes|Burning Land|Gamble|Type Zero Magic Crusher|Minor Goblin Official|Attack and Receive|Shift|Fairy's Hand Mirror|Mystic Probe|Major Riot|Ceasefire|Metal Detector|World Suppression|Fake Trap",
  // Not worth a card in the hands of this CPU: they help the opponent as much, or need a plan it doesn't have.
  never: "Reverse Trap|The Eye of Truth|Light of Intervention|Dragon Capture Jar|D. Tribe|Two-Pronged Attack|Eternal Rest|DNA Surgery|Imperial Order|Prohibition|The Regulation of Tribe|Curse of Fiend|Darkness Approaches|Dimensionhole|Monster Recovery|Tailor of the Fickle|The Cheerful Coffin|Solomon's Lawbook|Shadow of Eyes|Armored Glass|Infinite Dismissal|Earthshaker|Chain Destruction|Chorus of Sanctuary|Germ Infection",
};
const SPELL = 2, TRAP = 4, RITUAL = 0x80, EQUIP = 0x40000, FIELD = 0x80000;
const hand = new Map(Object.entries(byHand).flatMap(([role, list]) => list.split("|").map((name) => [name, role])));

// Whose cards an effect picks from, as [our side, their side], for example ["0", "LOCATION_MZONE"].
const sides = (code) => [...code.matchAll(/(?:SelectTarget|SelectMatchingCard|GetMatchingGroup|GetFieldGroup)\([^\n]*?\b((?:0|LOCATION_[A-Z+_]+)),\s*((?:0|LOCATION_[A-Z+_]+))/g)].map((m) => [m[1], m[2]]);

// For the cards the script says nothing about. The order matters: the first line that matches wins.
// A leading "lock" is a rule that binds both players, which this CPU has no plan for.
const BY_TEXT = [
  ["fusion", /Fusion Summon/i],
  ["revive", /Special Summon[^.]*(from (your|either)[^.]*Graveyard)|(from (your|either)[^.]*Graveyard)[^.]*Special Summon/i],
  ["shield", /(you (take|receive) no[^.]*damage|damage[^.]*becomes? 0|cannot be destroyed|negate (the|an|that) attack)/i],
  ["negate", /negate (the )?(activation|summon|effect)|and negate|negate that/i],
  ["hinder", /(monsters?[^.]*your opponent[^.]*|opponent'?s?[^.]*monsters?[^.]*)(lose|cannot attack|cannot change|to (face-up )?Defense Position|face-down)|cannot (declare an )?attack|change[^.]*(monster)[^.]*(Defense|face-down)/i],
  ["boost", /(gains?|increase[sd]?( the)?)[^.]*(ATK|DEF)|(ATK|DEF)[^.]*(increase|becomes? (double|twice)|doubled)/i],
  ["hinder", /(ATK|DEF)[^.]*(lose|decrease|halved|becomes? 0)|lose[^.]*(ATK|DEF)/i],
  ["backrow", /(destroy|remove from play|banish|return)[^.]*(Spell|Trap) (Card|Zone)/i],
  ["removal", /(destroy|remove from play|banish|return|take control|send)[^.]*(opponent|attacking|that target|targets?)[^.]*(monster|card)?|opponent[^.]*(destroys?|removes?|banish|sends?)[^.]*monster/i],
  ["search", /add[^.]*to (your|the) hand|Special Summon|Normal Summon/i],
  ["draw", /\bdraw [a-z0-9]+ cards?|draws? (1|2|3) /i],
  ["life", /(damage|Life Points|LP)/i],
  ["never", /(neither player|both players|each player|no monsters? can|cannot be (Summoned|activated|Set)|monsters? cannot)/i],
  ["minor", /./],
];

export function roleOf({ name, type, desc = "" }, script = "") {
  if (hand.has(name)) return hand.get(name);
  if (!(type & (SPELL | TRAP))) return undefined;
  if (type & RITUAL) return "ritual";
  if (type & FIELD) return "field";
  const code = script.replace(/--.*$/gm, ""), has = (s) => code.includes(s), from = sides(code);
  const change = [...code.matchAll(/SetCode\(EFFECT_UPDATE_ATTACK\)[\s\S]*?SetValue\((-?\d+)\)/g), ...code.matchAll(/SetCode\(EFFECT_UPDATE_DEFENSE\)[\s\S]*?SetValue\((-?\d+)\)/g)].map((m) => +m[1])[0];
  if (has("CATEGORY_NEGATE") || has("CATEGORY_DISABLE")) return "negate";
  if (has("CATEGORY_CONTROL")) return "removal";
  if (has("CATEGORY_SPECIAL_SUMMON") && from.some(([own]) => own === "LOCATION_GRAVE")) return "revive";
  if (has("CATEGORY_SPECIAL_SUMMON")) return "search";
  if (has("EFFECT_CANNOT_ATTACK")) return "hinder";
  if (change || has("EFFECT_SET_ATTACK_FINAL")) return change < 0 ? "hinder" : "boost";
  if (type & EQUIP && /EFFECT_UPDATE_(ATTACK|DEFENSE)/.test(code)) return "boost";
  if (type & EQUIP) return byText(desc, type);
  if (has("CATEGORY_DESTROY")) {
    if (/Is(SpellTrap|Spell|Trap)\b|TYPE_SPELL|TYPE_TRAP/.test(code)) return has("GetMatchingGroup(") && !has("SelectTarget(") ? "storm" : "backrow";
    return from.some(([own, their]) => own === "LOCATION_MZONE" && their === "LOCATION_MZONE") && !has("SelectTarget(") ? "sweep" : "removal";
  }
  if (has("CATEGORY_TOHAND") && from.some(([, their]) => their === "LOCATION_ONFIELD")) return "storm";
  if (has("CATEGORY_DRAW") || has("CATEGORY_HANDES") || has("CATEGORY_TODECK") || has("CATEGORY_TOHAND")) return "draw";
  if (has("CATEGORY_DAMAGE") || has("CATEGORY_RECOVER")) return "life";
  return byText(desc, type);
}

const byText = (desc, type) => {
  const role = BY_TEXT.find(([, pattern]) => pattern.test(desc.replace(/\s+/g, " ")))?.[0];
  return role === "fusion" && type & TRAP ? "search" : role;
};

// Many Equip Spells fit only one Type or Attribute. Returns masks of what fits, or undefined when anything does.
export function fitsOf({ type }, script, constants) {
  if (!(type & EQUIP) || script.includes("aux.NOT")) return undefined;
  const line = script.match(/AddEquipProcedure\((.*)/)?.[1] ?? "", mask = (kind) => [...line.matchAll(new RegExp(`${kind}_[A-Z]+`, "g"))].reduce((a, [n]) => a | (constants[n] ?? 0), 0);
  const race = mask("RACE"), attribute = mask("ATTRIBUTE");
  return race || attribute ? { race, attribute } : undefined;
}
