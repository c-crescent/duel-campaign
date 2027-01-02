// Exact checks of our own code, plus a light check that the engine and card data still work together.
// The rules themselves are EDOPro's and are trusted.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SelectBattleCMDAction as Battle, SelectIdleCMDAction as Idle } from "ocgcore-wasm";
import { Loc, M, Pos, createDuel, createSimulator, declarable, isFaceDown, loadRecord, replayDuel, rng, rulesFor, runDuel, saveRecord, simulation, TAKE_BACK, TURN_COUNTS } from "./engine.js";
import { dueEffect, findSum, makeBot, negated, safeFromAttacks, setIsDoomed, worthIt } from "./bot.js";
import * as C from "./campaign.js";
const data = JSON.parse(readFileSync("data.json", "utf8"));
const id = (name) => Object.values(data.cards).find((c) => c.name === name).id;
const forty = (...names) => ({ main: Array.from({ length: 40 }, (_, i) => id(names[i % names.length])), extra: [] });
const deckOf = (starter) => C.activeDeck(C.newSave(data, starter));
const starters = data.starters.slice(0, 2).map(deckOf);
// Looking ahead has its own test; these are about the usual choices, and are far quicker without it.
const bots = (seed) => { const r = rng(seed); return [0, 1].map(() => makeBot(data, r, { plan: false })); };

// ---- Engine and card data ------------------------------------------------------------------
test("every card loads", async () => {
  const ids = Object.values(data.cards).filter((c) => !(c.type & 0x4000)).map((c) => c.id);
  for (let i = 0; i < ids.length; i += 40) {
    const batch = ids.slice(i, i + 40), deck = { main: batch.filter((c) => !C.isExtra(data, c)), extra: batch.filter((c) => C.isExtra(data, c)) };
    const duel = await createDuel({ data, decks: [deck, { main: [], extra: [] }], seed: 1, ask: [() => duel.stop(), () => duel.stop()] });
    assert.deepEqual((await duel.run()).problems, []);
  }
});

test("Double Spell in both GYs doesn't crash the engine", async () => {
  // Passing players discard down to six cards, so both GYs soon hold a Double Spell.
  const deck = forty("Double Spell");
  await scripted({ decks: [deck, deck], act: () => null, turns: 6 });
});

// Runs a duel where `act(question, view)` answers when it wants to; otherwise both players pass.
async function scripted({ decks, act, turns = 4, setup }) {
  const seen = [], passing = [0, 1].map(() => makeBot(data, rng(1)));
  const ask = [0, 1].map((p) => async (m, ctx) => {
    assert.equal(ctx.retries, 0, `rejected answer to ${M[m.type]}`);
    seen.push({ p, m, view: ctx.view });
    const mine = act(p, m, ctx.view);
    if (mine) return mine;
    if (m.type === M.SELECT_IDLECMD) return { type: 1, action: m.to_ep ? Idle.TO_EP : Idle.TO_BP, index: null };
    if (m.type === M.SELECT_BATTLECMD) return { type: 0, action: Battle.TO_EP, index: null };
    if (m.type === M.SELECT_CHAIN && !m.forced) return { type: 8, index: null };
    return passing[p](m, ctx);
  });
  const r = await (await createDuel({ data, decks, ask, seed: 1, setup, limits: { turns, stepsPerTurn: 10000 } })).run();
  assert.deepEqual(r.problems, []);
  return { ...r, seen };
}
const idle = (action) => ({ type: 1, action, index: 0 });

test("known card: Pot of Greed draws two cards", async () => {
  let before = null, after = null;
  await scripted({ decks: [forty("Pot of Greed"), forty("Mystical Elf")], turns: 1, act: (p, m, v) => {
    if (m.type !== M.SELECT_IDLECMD || p) return null;
    if (!before) { before = v.me; return idle(Idle.SELECT_ACTIVATE); }
    after ??= v.me;
    return null;
  } });
  assert.equal(after.hand.length, before.hand.length + 1);
  assert.equal(after.deck, before.deck - 2);
  assert.equal(after.grave.length, 1);
});

test("known card: Raigeki destroys the opponent's monsters", async () => {
  let before = null, after = null;
  await scripted({ decks: [forty("Battle Ox"), forty("Raigeki")], turns: 2, act: (p, m, v) => {
    if (m.type !== M.SELECT_IDLECMD) return null;
    if (p === 0) return m.summons.length ? idle(Idle.SELECT_SUMMON) : null;
    if (!before) { before = v.opp; return idle(Idle.SELECT_ACTIVATE); }
    after ??= v.opp;
    return null;
  } });
  assert.equal(before.monsters.filter(Boolean).length, 1);
  assert.equal(after.monsters.filter(Boolean).length, 0);
  assert.equal(after.grave.length, 1);
});

test("a direct attack costs the attacker's ATK in life points", async () => {
  const r = await scripted({ decks: [forty("Battle Ox"), forty("Pot of Greed")], turns: 3, act: (p, m) => {
    if (p) return null;
    if (m.type === M.SELECT_IDLECMD) return m.summons.length && !m.to_bp ? idle(Idle.SELECT_SUMMON) : m.to_bp ? { type: 1, action: Idle.TO_BP, index: null } : null;
    return m.type === M.SELECT_BATTLECMD && m.attacks.length ? { type: 0, action: Battle.SELECT_BATTLE, index: 0 } : null;
  } });
  assert.deepEqual(r.lp, [8000, 8000 - data.cards[id("Battle Ox")].atk]);
});

// ---- The whole card pool -------------------------------------------------------------------
test("every card in card-pool.csv is in the game, in a set, and in its era", () => {
  const rows = readFileSync("card-pool.csv", "utf8").trim().split(/\r?\n/).slice(1);
  const cards = Object.values(data.cards).filter((c) => !(c.type & 0x4000));
  assert.equal(cards.length, rows.length + 1, "every row, and the final reward");
  assert.deepEqual([1, 2, 3].map((era) => cards.filter((c) => c.era === era).length), [1628, 1218, 1669]);
  const obtainable = new Set(Object.values(data.sets).flatMap((l) => l.map((c) => c.id)));
  assert.deepEqual(cards.filter((c) => !obtainable.has(c.id)).map((c) => c.name), []);
  assert.equal(data.cards[data.reward].name, "Dark Highlander");
});

// releases.csv dates every set number. A series that ran for years, such as the championship prize cards, has a line for
// each number, so no card is dated by the first of its series.
test("every card is in the era it first came out in", () => {
  const read = (file) => readFileSync(file, "utf8").trim().split(/\r?\n/).slice(1)
    .map((line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)].map((m) => m[1].replace(/^"|"$/g, "").replaceAll('""', '"')));
  const dates = new Map(read("releases.csv").map(([number, released]) => [number, released]));
  // GX starts with The Lost Millennium, 5D's with the 2008 starter deck.
  const eraOf = (date) => (date < "2005-06-01" ? 1 : date < "2008-08-05" ? 2 : 3);
  const wrong = [];
  for (const [, name, era, kind, first, prints] of read("card-pool.csv")) {
    // A booster card goes by its first booster, any other by its first product. A few prize cards have no number.
    const numbers = kind === "Booster" ? [first] : prints ? prints.split(" ") : [name];
    const found = numbers.map((n) => dates.get(n) ?? dates.get(n.split("-")[0]));
    if (found.some((date) => !date)) wrong.push(`${name}: releases.csv has no date for ${numbers.filter((n, i) => !found[i]).join(", ")}`);
    else if (eraOf(found.sort()[0]) !== +era) wrong.push(`${name}: era ${era}, but out on ${found[0]}`);
  }
  assert.deepEqual(wrong, []);
});

test("a deck's cards are counted by super type", () => {
  const id = (name) => Object.values(data.cards).find((c) => c.name === name).id;
  const names = ["Dark Magician", "Magician of Black Chaos", "Raigeki", "Mirror Force", "Flame Swordsman", "Stardust Dragon", "Pot of Greed"];
  assert.deepEqual(C.typeCounts(data, names.map(id)), { monster: 2, spell: 2, trap: 1, fusion: 1, synchro: 1 }); // a Ritual Monster is a Monster
});

test("GX and 5D's cards bring the rules with Synchro Monsters", () => {
  const dm = forty("Battle Ox"), gx = forty("Elemental HERO Stratos"), ds = { ...dm, extra: [id("Junk Warrior")] };
  assert.equal(rulesFor(data, [dm, dm]), "MODE_GOAT");
  assert.equal(rulesFor(data, [dm, gx]), "MODE_MR1");
  assert.equal(rulesFor(data, [ds, dm]), "MODE_MR1");
});

test("the CPU Synchro Summons, and every card it declares is one it may", async () => {
  const names = ["Junk Synchron", "Speed Warrior", "Sonic Chick", "Battle Ox"];
  const deck = { main: forty(...names).main, extra: ["Junk Warrior", "Stardust Dragon", "Armory Arm"].map(id) };
  let synchros = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const onEvents = (events) => events.forEach((m) => { if (m.type === M.SPSUMMONING && data.cards[m.code].type & 0x2000) synchros++; });
    assert.deepEqual((await (await createDuel({ data, decks: [deck, deck], ask: bots(seed), seed, onEvents })).run()).problems, []);
  }
  assert.ok(synchros > 5, `only ${synchros} Synchro Summons`);
  const monsters = declarable(data, [1n, 0x4000010200000000n]); // "is a monster"
  assert.ok(monsters.length > 1000 && monsters.every((c) => c.type & 1));
});

test("the CPU Fusion Summons and Ritual Summons", async () => {
  for (const [bit, extra, ...main] of [[0x40, ["Thousand Dragon"], "Polymerization", "Baby Dragon", "Time Wizard", "Battle Ox"],
    [0x80, [], "Black Luster Ritual", "Black Luster Soldier", "Giant Soldier of Stone", "Mystical Elf"]]) {
    const deck = { main: forty(...main).main, extra: extra.map(id) };
    let summons = 0;
    const onEvents = (events) => events.forEach((m) => { if (m.type === M.SPSUMMONING && data.cards[m.code].type & bit) summons++; });
    for (let seed = 1; seed <= 10; seed++) await (await createDuel({ data, decks: [deck, deck], ask: bots(seed), seed, onEvents })).run();
    assert.ok(summons > 3, `only ${summons} of them`);
  }
});

// ---- What a player may see -----------------------------------------------------------------
test("the CPU looks ahead to the order that gets more onto the field", async () => {
  // Gale can join another Blackwing from the hand, so Blizzard has to be summoned first for both to get out.
  const simulator = await createSimulator(data);
  const cards = ["Blackwing - Gale the Whirlwind", "Blackwing - Blizzard the Far North"].map((name) => ({ code: id(name), controller: 0, location: Loc.HAND, sequence: 0, position: Pos.FACEDOWN }));
  const sim = simulation(simulator, { rules: "MODE_MR1", lp: [8000, 8000], cards });
  const summoned = async (plan) => {
    const bot = makeBot(data, rng(1), { plan });
    let code;
    const duel = await sim([async (m, ctx) => {
      const answer = await bot(m, ctx);
      if (m.type === M.SELECT_IDLECMD) { assert.equal(answer.action, Idle.SELECT_SUMMON); code = m.summons[answer.index].code; duel.stop(); }
      return answer;
    }, bot]);
    await duel.run();
    return data.cards[code].name;
  };
  // Without looking ahead it takes the stronger of the two.
  assert.equal(await summoned(false), "Blackwing - Gale the Whirlwind");
  assert.equal(await summoned(true), "Blackwing - Blizzard the Far North");
});

// The first answer of a CPU that has these face-up monsters and faces those. `set` are its own face-down ones.
async function firstAnswer(plan, { mine = [], set = [], theirs, hidden = [] }) {
  const put = (controller, position) => (name, i) => ({ code: id(name), controller, location: Loc.MZONE, sequence: i, position });
  const cards = [...mine.map(put(0, Pos.FACEUP_ATTACK)), ...set.map(put(0, Pos.FACEDOWN_DEFENSE)), ...theirs.map(put(1, Pos.FACEUP_ATTACK)),
    ...hidden.map((name, i) => put(1, Pos.FACEDOWN_DEFENSE)(name, theirs.length + i))];
  const sim = simulation(await createSimulator(data), { rules: "MODE_GOAT", lp: [8000, 8000], cards });
  const bot = makeBot(data, rng(1), { plan });
  let first;
  const duel = await sim([async (m, ctx) => {
    if (m.type === M.SELECT_IDLECMD && mine.length) return { type: 1, action: Idle.TO_BP, index: null };
    first = { m, answer: await bot(m, ctx) };
    duel.stop();
    return first.answer;
  }, bot]);
  await duel.run();
  return first;
}

test("the CPU tries an attack out before declaring it", async () => {
  // Cipher Soldier gains 2000 in battle with a Warrior, which its ATK doesn't show.
  const board = { mine: ["Amazoness Paladin"], theirs: ["Cipher Soldier"] };
  assert.equal((await firstAnswer(false, board)).answer.action, Battle.SELECT_BATTLE);
  assert.equal((await firstAnswer(true, board)).answer.action, Battle.TO_M2);
});

// Call of the Haunted brings back Summoned Skull once the CPU's Battle Ox has declared its attack. Under the 2008
// rules the engine then asks whether to go on with it; under the 2005 ones it is simply asked for an attack again.
test("the CPU calls off an attack when the new target is bad", async () => {
  for (const rules of ["MODE_GOAT", "MODE_MR1"]) for (const theirs of [[], ["Mystical Elf"]]) {
    const at = (team, name, location, position, sequence = 0) => ({ team, code: id(name), location, sequence, position });
    const setup = [at(0, "Call of the Haunted", Loc.SZONE, Pos.FACEDOWN_DEFENSE), at(0, "Summoned Skull", Loc.GRAVE, Pos.FACEUP_ATTACK),
      ...theirs.map((name) => at(0, name, Loc.MZONE, Pos.FACEUP_ATTACK)), at(1, "Battle Ox", Loc.MZONE, Pos.FACEUP_ATTACK)];
    const [waiting, attacking] = bots(1);
    let declared = false, called = false;
    const ask = [(m, ctx) => {
      if (m.type === M.SELECT_IDLECMD) return { type: 1, action: m.to_ep ? Idle.TO_EP : Idle.TO_BP, index: null };
      if (m.type !== M.SELECT_CHAIN) return waiting(m, ctx);
      if (!declared || called || !m.selects.length) return { type: 8, index: m.forced ? 0 : null };
      called = true;
      return { type: 8, index: 0 };
    }, async (m, ctx) => {
      const a = await attacking(m, ctx);
      declared ||= m.type === M.SELECT_BATTLECMD && a.action === Battle.SELECT_BATTLE;
      return a;
    }];
    const r = await (await createDuel({ data, decks: [forty("Mystical Elf"), forty("Mystical Elf")], setup, rules, ask, seed: 1, limits: { turns: 2, stepsPerTurn: 500 } })).run();
    assert.deepEqual(r.problems, []);
    assert.ok(called, `${rules}: Call of the Haunted was never used`);
    // It may still turn on the Mystical Elf, which it beats by 900, but never runs into the Skull.
    assert.deepEqual(r.lp, [8000 - 900 * theirs.length, 8000], `${rules}, ${theirs}`);
  }
});

// Summoned Skull has 2500 ATK but only 1200 DEF, so Water Omotics (1400 ATK) can beat it once it is turned face-down.
const onTable = (team, name, location, position, sequence = 0) => ({ team, code: id(name), location, sequence, position });
test("the CPU attacks a face-down monster it has seen, and not one it hasn't", async () => {
  for (const plan of [false, true]) for (const seen of [true, false]) {
    const setup = [onTable(0, "Summoned Skull", Loc.MZONE, seen ? Pos.FACEUP_ATTACK : Pos.FACEDOWN_DEFENSE),
      ...(seen ? [onTable(1, "Book of Moon", Loc.HAND, Pos.FACEDOWN)] : [])];
    const bot = makeBot(data, rng(1), { plan });
    let booked = false, attacked = false;
    const ask = [(m, ctx) => (m.type === M.SELECT_IDLECMD ? { type: 1, action: m.to_ep ? Idle.TO_EP : Idle.TO_BP, index: null } : bots(1)[0](m, ctx)), async (m, ctx) => {
      const book = m.type === M.SELECT_IDLECMD && !booked ? m.activates.findIndex((c) => c.code === id("Book of Moon")) : -1;
      if (book >= 0) { booked = true; return { type: 1, action: Idle.SELECT_ACTIVATE, index: book }; }
      const a = await bot(m, ctx);
      attacked ||= m.type === M.SELECT_BATTLECMD && a.action === Battle.SELECT_BATTLE;
      return a;
    }];
    const duel = await createDuel({ data, decks: [forty("Mystical Elf"), forty("Water Omotics")], setup, ask, seed: 1, limits: { turns: 2, stepsPerTurn: 500 } });
    const r = await duel.run();
    assert.deepEqual(r.problems, []);
    assert.equal(booked, seen);
    assert.equal(attacked, seen, `plan ${plan}, seen ${seen}`);
  }
});

test("a face-down monster is known to those who saw it, until it is shuffled with others", async () => {
  const setup = [onTable(0, "Summoned Skull", Loc.MZONE, Pos.FACEUP_ATTACK), onTable(0, "Mystical Elf", Loc.MZONE, Pos.FACEDOWN_DEFENSE, 1),
    onTable(0, "Book of Moon", Loc.HAND, Pos.FACEDOWN), onTable(0, "Shifting Shadows", Loc.SZONE, Pos.FACEUP_ATTACK)];
  const looks = [];
  let duel;
  const play = (name) => (m) => ({ type: 1, action: Idle.SELECT_ACTIVATE, index: m.activates.findIndex((c) => c.code === id(name)) });
  const steps = [play("Book of Moon"), play("Shifting Shadows")];
  const ask = [(m, ctx) => {
    if (m.type !== M.SELECT_IDLECMD) return bots(1)[0](m, ctx);
    looks.push(duel.view(1).opp.monsters.filter(Boolean).map((c) => (c.hidden ? c.known?.code ?? "secret" : "face-up")));
    const step = steps.shift();
    if (step) return step(m);
    duel.stop();
    return { type: 1, action: Idle.TO_EP, index: null };
  }, bots(1)[1]];
  duel = await createDuel({ data, decks: [forty("Mystical Elf"), forty("Mystical Elf")], setup, ask, seed: 1 });
  assert.deepEqual((await duel.run()).problems, []);
  assert.deepEqual(looks, [["face-up", "secret"], [id("Summoned Skull"), "secret"], ["secret", "secret"]]);
});

test("the CPU doesn't flip a monster up to be run over", async () => {
  // It could beat the Set monster, and Summoned Skull would then beat it.
  const flips = async (theirs) => (await firstAnswer(false, { set: ["Dark Blade"], theirs, hidden: ["Mystical Elf"] })).answer.action === Idle.SELECT_POS_CHANGE;
  assert.equal(await flips([]), true);
  assert.equal(await flips(["Summoned Skull"]), false);
});

test("the CPU doesn't put a monster that would destroy itself there in defense", async () => {
  const mon = (name, more = {}) => ({ code: id(name), position: Pos.FACEUP_ATTACK, atk: data.cards[id(name)].atk, def: data.cards[id(name)].def, ...more });
  const view = (mine) => ({ turn: 1, player: 0, me: { lp: 8000, monsters: mine, spells: [], hand: [] }, opp: { lp: 8000, monsters: [mon("Blue-Eyes White Dragon")], spells: [], hand: [] } });
  const bot = (m, mine = []) => makeBot(data, rng(1), { plan: false })(m, { view: view(mine), hint: "", retries: 0 });
  const turns = async (name, more) => (await bot({ type: M.SELECT_IDLECMD, summons: [], monster_sets: [], special_summons: [], spell_sets: [], activates: [], to_bp: true, to_ep: true,
    pos_changes: [{ code: id(name), controller: 0, location: Loc.MZONE, sequence: 0 }] }, [mon(name, more)])).action === Idle.SELECT_POS_CHANGE;
  const arrives = async (name, positions) => (await bot({ type: M.SELECT_POSITION, code: id(name), positions })).position;
  assert.equal(await turns("Battle Ox"), true, "others still defend");
  assert.equal(await arrives("Battle Ox", Pos.FACEUP_ATTACK | Pos.FACEUP_DEFENSE), Pos.FACEUP_DEFENSE);
  for (const name of ["Cloudian - Turbulence", "Cloudian - Cirrostratus", "Cloudian - Altus", "Cloudian - Nimbusman", "Berserk Gorilla"]) {
    assert.equal(await turns(name), false, name);
    assert.equal(await turns(name, { disabled: true }), true, `${name} is safe there while its effects are negated`);
    assert.equal(await arrives(name, Pos.FACEUP_ATTACK | Pos.FACEUP_DEFENSE), Pos.FACEUP_ATTACK, name);
    assert.equal(await arrives(name, Pos.FACEUP_DEFENSE | Pos.FACEDOWN_DEFENSE), Pos.FACEDOWN_DEFENSE, name);
  }
});

test("Amazoness Spellcaster is aimed where the attack gets the most", async () => {
  const at = (sequence, name, atk) => ({ controller: 1, location: Loc.MZONE, sequence, position: Pos.FACEUP_ATTACK, code: id(name), atk, def: 0 });
  const paladin = { controller: 0, location: Loc.MZONE, sequence: 0, position: Pos.FACEUP_ATTACK, code: id("Amazoness Paladin"), atk: 2300, def: 0 };
  // Two Jirai Gumo, one of them equipped: swapping with the other one leaves it the weaker target.
  const theirs = [at(0, "Jirai Gumo", 2700), at(1, "Jirai Gumo", 3400)];
  const view = { turn: 1, player: 0, source: id("Amazoness Spellcaster"), me: { lp: 8000, monsters: [paladin], spells: [], hand: [] }, opp: { lp: 8000, monsters: theirs, spells: [], hand: [] } };
  const question = { type: M.SELECT_CARD, min: 1, max: 1, selects: theirs };
  const answer = await makeBot(data, rng(1), { plan: false })(question, { view, hint: "Select a face-up card(s)", retries: 0 });
  assert.deepEqual(answer.indicies, [0]);
});

// No card in either starter deck shows a hand for longer than its own effect, so between effects
// every card in the other hand must be hidden.
test("a player's view never names hidden cards", async () => {
  let faceDown = 0, hands = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const ask = bots(seed).map((bot, p) => (m, ctx) => {
      const v = ctx.view;
      assert.equal(v.player, p);
      for (const c of v.opp.hand) { hands++; assert.ok(c.hidden && !("code" in c) && !("atk" in c), "a card in the other hand is visible"); }
      for (const c of [...v.opp.monsters, ...v.opp.spells].filter(Boolean)) if (isFaceDown(c.position)) { faceDown++; assert.ok(c.hidden && !("code" in c) && !("atk" in c), "a set card is visible"); }
      assert.deepEqual(v.opp.extra, []);
      assert.equal(typeof v.opp.deck, "number");
      assert.ok(v.me.hand.every((c) => c.code), "your own hand is hidden from you");
      return bot(m, ctx);
    });
    await (await createDuel({ data, decks: starters, ask, seed })).run();
  }
  assert.ok(hands > 1000 && faceDown > 100, "the duels didn't cover enough hidden cards");
});

// ---- Limits, problems and records ----------------------------------------------------------
const outcome = ({ winner, stopped, turns, lp }) => ({ winner, stopped, turns, lp });
test("a view counts a card's counters, and doesn't give their type as the number", async () => {
  // Venom Swamp puts a Venom Counter on each monster at every End Phase, and each costs 500 ATK.
  const VENOM = 0x1009, seen = new Map();
  const setup = [{ team: 0, code: id("Jinzo"), location: Loc.MZONE, sequence: 2, position: Pos.FACEUP_ATTACK },
    { team: 1, code: id("Venom Swamp"), location: Loc.SZONE, sequence: 5, position: Pos.FACEUP_ATTACK }];
  await scripted({ decks: [forty("Mystical Elf"), forty("Mystical Elf")], setup, turns: 3, act: (p, m, v) => {
    const jinzo = (p ? v.opp : v.me).monsters[2];
    if (m.type === M.SELECT_IDLECMD) seen.set(v.turn, [jinzo.counters, jinzo.atk]);
    return null;
  } });
  assert.deepEqual([...seen.values()], [[{}, 2400], [{ [VENOM]: 1 }, 1900], [{ [VENOM]: 2 }, 1400]]);
});

test("a view counts every type of counter on a card, also when there are as many of each", async () => {
  // Breaker gets a Spell Counter when it is Normal Summoned, and a Venom Counter at the End Phase.
  const SPELL = 0x1, VENOM = 0x1009, seen = new Map();
  const setup = [{ team: 1, code: id("Venom Swamp"), location: Loc.SZONE, sequence: 5, position: Pos.FACEUP_ATTACK }];
  await scripted({ decks: [forty("Breaker the Magical Warrior"), forty("Mystical Elf")], setup, turns: 3, act: (p, m, v) => {
    if (m.type !== M.SELECT_IDLECMD) return null;
    const breaker = (p ? v.opp : v.me).monsters.find(Boolean);
    if (!breaker) return idle(Idle.SELECT_SUMMON);
    seen.set(v.turn, breaker.counters);
    return null;
  } });
  assert.deepEqual([...seen.values()], [{ [SPELL]: 1 }, { [SPELL]: 1, [VENOM]: 1 }, { [SPELL]: 1, [VENOM]: 2 }]);
});

test("an endless duel is stopped as a draw", async () => {
  const play = async (limits) => (await createDuel({ data, decks: starters, ask: bots(3), seed: 3, limits })).run();
  assert.equal((await play(undefined)).stopped, undefined);
  const byTurns = await play({ turns: 2, stepsPerTurn: 10000 });
  assert.deepEqual([byTurns.winner, byTurns.stopped, byTurns.turns], [2, "turns", 3]);
  const bySteps = await play({ turns: 200, stepsPerTurn: 5 });
  assert.deepEqual([bySteps.winner, bySteps.stopped], [2, "steps"]);
});

test("the CPU leaves a loop of its own making, and attacks when it must", () => {
  const view = { turn: 1, player: 0, me: { monsters: [{ code: id("Battle Ox"), position: 1, atk: 1700 }], spells: [], hand: [] }, opp: { monsters: [], spells: [], hand: [] } };
  const attack = { controller: 0, location: Loc.MZONE, sequence: 0, code: id("Battle Ox"), can_direct: true };
  return (async () => {
    const bot = makeBot(data, rng(1)), battle = { type: M.SELECT_BATTLECMD, chains: [], attacks: [attack], to_m2: true, to_ep: true };
    let asked = 0, a;
    do { a = await bot(battle, { view, hint: "", retries: 0 }); asked++; } while (a.action === Battle.SELECT_BATTLE && asked < 5000);
    assert.ok(asked > 1 && asked < 5000, `still attacking after ${asked} questions`);
    const forced = await bot({ ...battle, to_m2: false, to_ep: false }, { view, hint: "", retries: 0 });
    assert.deepEqual([forced.action, forced.index], [Battle.SELECT_BATTLE, 0]);
  })();
});

test("the CPU finds cards that add up, even among dozens", () => {
  const ask = (amounts, amount) => ({ selects: amounts.map((a) => ({ amount: a })), selects_must: [], select_max: 0, min: 1, max: 99, amount });
  assert.deepEqual(findSum(ask([4, 3, 5, 1], 8)), [0, 1, 3]);
  assert.deepEqual(findSum(ask(Array(40).fill(4), 9)), []); // none can, and trying every set would take days
  assert.deepEqual(findSum(ask([...Array(40).fill(4), 1], 9)), [0, 1, 40]);
});

test("the CPU picks its attacks", async () => {
  const mon = (name, sequence) => ({ code: id(name), controller: 0, location: Loc.MZONE, sequence, position: 1, atk: data.cards[id(name)].atk, def: data.cards[id(name)].def });
  const attacks = async (mine, theirs, lp = 8000) => {
    const view = { turn: 1, player: 0, me: { monsters: mine.map(mon), spells: [], hand: [] }, opp: { lp, monsters: theirs.map((n, i) => ({ ...mon(n, i), controller: 1 })), spells: [], hand: [] } };
    const m = { type: M.SELECT_BATTLECMD, chains: [], attacks: mine.map((n, sequence) => ({ code: id(n), sequence, can_direct: !theirs.length })), to_m2: true, to_ep: true };
    const a = await makeBot(data, rng(1))(m, { view, hint: "", retries: 0 });
    return a.action === Battle.SELECT_BATTLE ? mine[a.index] : null;
  };
  assert.equal(await attacks(["Summoned Skull", "Battle Ox"], ["Mystical Elf"]), "Battle Ox", "the smallest monster that wins");
  assert.equal(await attacks(["Battle Ox", "Summoned Skull"], [], 2000), "Summoned Skull", "the attack that ends the duel");
  assert.equal(await attacks(["Battle Ox"], ["Battle Ox"]), null, "an even trade gains nothing");
  assert.equal(await attacks(["Battle Ox", "Mystical Elf"], ["Battle Ox"]), "Battle Ox", "an even trade leaves it the only one with a monster");
});

test("the CPU doesn't cancel a card choice before choosing", async () => {
  const bot = makeBot(data, rng(1)), card = { controller: 0, location: Loc.GRAVE, sequence: 0, code: id("Battle Ox") };
  const view = { turn: 1, player: 0, me: { monsters: [], spells: [] }, opp: { monsters: [], spells: [] } };
  const ask = (select_cards, unselect_cards) => bot({ type: M.SELECT_UNSELECT_CARD, can_finish: true, can_cancel: true, select_cards, unselect_cards }, { view, hint: "", retries: 0 });
  assert.equal((await ask([card], [])).index, 0);
  assert.equal((await ask([card], [card])).index, null);
});

test("every Spell and Trap has a role, and known ones have the right one", () => {
  const role = (name) => data.cards[id(name)].role;
  for (const c of Object.values(data.cards)) if (c.type & 6) assert.ok(c.role, `${c.name} has no role`);
  for (const [want, ...names] of [["draw", "Pot of Greed", "Graceful Charity"], ["storm", "Heavy Storm", "Giant Trunade"], ["sweep", "Dark Hole"],
    ["removal", "Raigeki", "Fissure", "Change of Heart", "Trap Hole", "Mirror Force"], ["backrow", "Mystical Space Typhoon", "Dust Tornado", "De-Spell"],
    ["revive", "Monster Reborn", "Call of the Haunted"], ["boost", "Castle Walls", "Reinforcements", "Malevolent Nuzzler", "Axe of Despair", "Rush Recklessly"],
    ["hinder", "Shadow Spell", "Spellbinding Circle", "Ring of Magnetism"], ["ritual", "Black Illusion Ritual"], ["negate", "Magic Jammer"], ["life", "Ookazi", "Dian Keto the Cure Master"]])
    for (const name of names) assert.equal(role(name), want, name);
});

// Plays the starters against each other and looks at every card the CPU points a Spell or Trap at.
test("the CPU points its cards at the right side", async () => {
  let helped = 0, harmed = 0;
  for (let a = 0; a < data.starters.length; a++) for (let b = 0; b < data.starters.length; b++) for (let seed = 1; a !== b && seed <= 6; seed++) {
    const ask = bots(seed * 100 + a * 10 + b).map((bot, p) => async (m, ctx) => {
      const reply = await bot(m, ctx), role = data.cards[ctx.view.source]?.role;
      if (m.type !== M.SELECT_CARD || !reply.indicies || !["boost", "removal", "bounce", "pair", "backrow", "hinder", "crossout"].includes(role)) return reply;
      const onField = (c) => c.location === Loc.MZONE || c.location === Loc.SZONE, picked = reply.indicies.map((i) => m.selects[i]);
      if (!m.selects.every(onField) || !m.selects.some((c) => c.controller === p) || !m.selects.some((c) => c.controller !== p)) return reply;
      const name = data.cards[ctx.view.source].name;
      if (role === "boost") { helped++; assert.ok(picked.every((c) => c.controller === p), `${name} strengthened the opponent`); }
      else { harmed++; assert.ok(picked.every((c) => c.controller !== p), `${name} hit the CPU's own card`); }
      return reply;
    });
    await (await createDuel({ data, decks: [a, b].map((x) => deckOf(data.starters[x])), ask, seed })).run();
  }
  assert.ok(helped > 20 && harmed > 20, `the duels didn't cover enough choices: ${helped} and ${harmed}`);
});

test("the CPU draws before its Normal Summon", async () => {
  const view = { turn: 1, player: 0, me: { lp: 8000, monsters: [], spells: [], hand: [{ code: id("Summoned Skull") }] }, opp: { lp: 8000, monsters: [], spells: [], hand: [] } };
  const m = { type: M.SELECT_IDLECMD, summons: [{ code: id("Battle Ox") }], monster_sets: [], special_summons: [], pos_changes: [], spell_sets: [], activates: [{ code: id("Pot of Greed") }], to_bp: false, to_ep: true };
  for (const plan of [false, true]) assert.equal((await makeBot(data, rng(1), { plan })(m, { view, hint: "", retries: 0 })).action, Idle.SELECT_ACTIVATE);
});

test("the CPU keeps back effects that would cost it more than they bring", () => {
  const mon = (name, more = {}) => ({ code: id(name), position: Pos.FACEUP_ATTACK, atk: data.cards[id(name)].atk, def: data.cards[id(name)].def, ...more });
  const worth = (name, { mine = [], theirs = [], back = 0, lp = 8000, used } = {}) =>
    worthIt(data, id(name), { me: { monsters: mine.map((n) => mon(n)), spells: [] }, opp: { lp, monsters: theirs.map((n) => mon(n)), spells: Array(back).fill({ hidden: true }) } }, used);
  // Icarus Attack destroys exactly two cards, so it needs two of theirs.
  assert.equal(worth("Icarus Attack", { theirs: ["Battle Ox"] }), false);
  assert.equal(worth("Icarus Attack", { theirs: ["Battle Ox"], back: 1 }), true);
  assert.equal(worth("Compulsory Evacuation Device", { mine: ["Battle Ox"], back: 1 }), false);
  // Sirocco stops every other monster attacking.
  const birds = ["Blackwing - Sirocco the Dawn", "Blackwing - Shura the Blue Flame"];
  assert.equal(worth("Blackwing - Sirocco the Dawn", { mine: birds, theirs: ["Battle Ox"] }), false, "they can already attack it");
  assert.equal(worth("Blackwing - Sirocco the Dawn", { mine: birds, theirs: ["Blue-Eyes White Dragon"] }), true, "only together can they beat it");
  assert.equal(worth("Blackwing - Sirocco the Dawn", { mine: birds, theirs: ["Blue-Eyes White Dragon"], used: { [id("Blackwing - Sirocco the Dawn")]: 1 } }), false);
  // Dark Strike Fighter gives up monsters only to finish the duel: levels 7 and 4 are 2200 damage.
  assert.equal(worth("Dark Strike Fighter", { mine: ["Dark Strike Fighter", "Battle Ox"], lp: 2300 }), false);
  assert.equal(worth("Dark Strike Fighter", { mine: ["Dark Strike Fighter", "Battle Ox"], lp: 2200 }), true);
  assert.equal(worth("Black Rose Dragon", { mine: ["Black Rose Dragon"], theirs: ["Battle Ox"] }), false);
});

// A view of our own Main Phase, or with `more` of anything else, and monsters as they stand on the table.
const standing = (name, more = {}) => ({ code: id(name), position: Pos.FACEUP_ATTACK, atk: data.cards[id(name)].atk, def: data.cards[id(name)].def, ...more });
const table = ({ mine = [], theirs = [], hand = [], back = 0 } = {}, more = {}) => ({ turn: 2, turnPlayer: 0, phase: 4, player: 0, lastActor: -1, pending: [],
  me: { lp: 8000, monsters: mine, spells: [], hand: hand.map((n) => ({ code: id(n) })) }, opp: { lp: 8000, monsters: theirs, spells: Array(back).fill({ hidden: true }), hand: [] }, ...more });

test("the CPU attacks a weak monster rather than leave it standing", async () => {
  const token = standing("Sheep Token", { position: Pos.FACEUP_DEFENSE });
  const question = { type: M.SELECT_BATTLECMD, chains: [], attacks: [{ code: id("Blue-Eyes White Dragon"), sequence: 0, can_direct: false }], to_m2: true, to_ep: true };
  const answer = await makeBot(data, rng(1), { plan: false })(question, { view: table({ mine: [standing("Blue-Eyes White Dragon")], theirs: [token] }, { phase: 8 }), hint: "", retries: 0 });
  assert.equal(answer.action, Battle.SELECT_BATTLE);
});

test("the CPU keeps effects that would only hurt its own side", () => {
  const worth = (name, board, more) => worthIt(data, id(name), table(board, more));
  const ox = standing("Battle Ox"), elf = standing("Mystical Elf");
  assert.equal(worth("Book of Moon", { mine: [ox] }), false, "there is only its own monster to turn down");
  assert.equal(worth("Book of Moon", { mine: [ox], theirs: [elf] }), true);
  assert.equal(worth("Mystical Space Typhoon", { theirs: [elf] }), false);
  assert.equal(worth("Chaos Sorcerer", { mine: [ox] }), false);
  // Tribe-Infecting Virus is Aqua itself, and Mystical Elf is a Spellcaster.
  assert.equal(worth("Tribe-Infecting Virus", { mine: [standing("Tribe-Infecting Virus")] }), false);
  assert.equal(worth("Tribe-Infecting Virus", { mine: [standing("Tribe-Infecting Virus")], theirs: [elf] }), true);
  assert.equal(worth("Scapegoat", {}), false, "not in its own Main Phase");
  assert.equal(worth("Scapegoat", {}, { turnPlayer: 1, phase: 8 }), true);
  // Yami raises Fiends and Spellcasters, whoever has them.
  assert.equal(worth("Yami", { hand: ["Battle Ox"], theirs: [elf] }), false);
  assert.equal(worth("Yami", { hand: ["Summoned Skull"] }), true);
});

test("the CPU uses Terra Firma's Tribute only to get past a monster", () => {
  const worth = (theirs) => worthIt(data, id("Elemental HERO Terra Firma"),
    table({ mine: [standing("Elemental HERO Terra Firma"), standing("Elemental HERO Woodsman")], theirs }));
  assert.equal(worth([standing("Battle Ox")]), false, "Terra Firma beats it as it is");
  assert.equal(worth([standing("Blue-Eyes White Dragon")]), true);
});

test("the CPU Tribute Summons Slifer, whose ATK is the cards in its hand", async () => {
  const token = standing("Sheep Token", { position: Pos.FACEUP_DEFENSE });
  const question = { type: M.SELECT_IDLECMD, summons: [{ code: id("Slifer the Sky Dragon") }], monster_sets: [], special_summons: [], pos_changes: [], spell_sets: [], activates: [], to_bp: false, to_ep: true };
  const view = table({ mine: [token, token, token], hand: ["Slifer the Sky Dragon", "Battle Ox", "Battle Ox"] });
  assert.equal((await makeBot(data, rng(1), { plan: false })(question, { view, hint: "", retries: 0 })).action, Idle.SELECT_SUMMON);
});

test("the CPU doesn't negate its own card", async () => {
  const question = { type: M.SELECT_CHAIN, forced: false, selects: [{ code: id("Stardust Dragon"), controller: 0, location: Loc.MZONE, sequence: 0 }] };
  const answers = async (player) => (await makeBot(data, rng(1), { plan: false })(question,
    { view: table({ mine: [standing("Stardust Dragon")] }, { pending: [{ code: id("Bottomless Trap Hole"), player }] }), hint: "", retries: 0 })).index;
  assert.equal(await answers(0), null);
  assert.equal(await answers(1), 0);
});

test("the CPU Sets a wall instead of Summoning it into attack", async () => {
  const card = { code: id("Giant Soldier of Stone") };
  const question = { type: M.SELECT_IDLECMD, summons: [card], monster_sets: [card], special_summons: [], pos_changes: [], spell_sets: [], activates: [], to_bp: false, to_ep: true };
  const answer = await makeBot(data, rng(1), { plan: false })(question, { view: table({ hand: ["Giant Soldier of Stone"] }), hint: "", retries: 0 });
  assert.equal(answer.action, Idle.SELECT_MONSTER_SET);
});

test("the CPU uses Castle Walls only when it turns the battle", async () => {
  const uses = async (defender) => {
    const cards = [{ code: id("Battle Ox"), controller: 0, location: Loc.MZONE, sequence: 0, position: Pos.FACEUP_ATTACK },
      { code: id(defender), controller: 1, location: Loc.MZONE, sequence: 0, position: Pos.FACEUP_DEFENSE },
      { code: id("Castle Walls"), controller: 1, location: Loc.SZONE, sequence: 0, position: Pos.FACEDOWN_DEFENSE }];
    const sim = simulation(await createSimulator(data), { rules: "MODE_GOAT", lp: [8000, 8000], cards });
    const bot = makeBot(data, rng(1), { plan: false });
    let attacked = false, used = false;
    const duel = await sim([async (m) => {
      if (m.type === M.SELECT_IDLECMD) return { type: 1, action: attacked ? Idle.TO_EP : Idle.TO_BP, index: null };
      if (m.type === M.SELECT_BATTLECMD) {
        if (attacked) { duel.stop(); return { type: 0, action: Battle.TO_EP, index: null }; }
        attacked = true;
        return { type: 0, action: Battle.SELECT_BATTLE, index: 0 };
      }
      return m.type === M.SELECT_CHAIN ? { type: 8, index: null } : bot(m, { view: duel.view(0), hint: "", retries: 0 });
    }, async (m, ctx) => {
      const a = await bot(m, ctx);
      if (m.type === M.SELECT_CHAIN && a.index !== null) used = true;
      return a;
    }]);
    await duel.run();
    assert.ok(attacked);
    return used;
  };
  assert.equal(await uses("Feral Imp"), true, "1400 DEF becomes 1900, over Battle Ox's 1700");
  assert.equal(await uses("Giant Soldier of Stone"), false, "2000 DEF already holds");
});

test("the CPU uses Megamorph, Toon World and Rituals only when they help", async () => {
  const mon = (name, more = {}) => ({ code: id(name), position: 1, atk: data.cards[id(name)].atk, def: data.cards[id(name)].def, ...more });
  const plays = async (name, { hand = [], mine = [], theirs = [], lp = [8000, 8000] }) => {
    const none = { spells: [], hand: [] }, me = { ...none, lp: lp[0], monsters: mine, hand: hand.map((n) => ({ code: id(n) })) };
    const view = { turn: 1, player: 0, me, opp: { ...none, lp: lp[1], monsters: theirs } };
    const m = { type: M.SELECT_IDLECMD, summons: [], monster_sets: [], special_summons: [], pos_changes: [], spell_sets: [], activates: [{ code: id(name) }], to_bp: false, to_ep: true };
    return (await makeBot(data, rng(1))(m, { view, hint: "", retries: 0 })).action === Idle.SELECT_ACTIVATE;
  };
  const ox = mon("Battle Ox");
  assert.equal(await plays("Megamorph", { mine: [ox], lp: [4000, 8000] }), true);
  assert.equal(await plays("Megamorph", { mine: [ox], lp: [8000, 4000] }), false);
  assert.equal(await plays("Megamorph", { theirs: [ox], lp: [8000, 4000] }), true);
  assert.equal(await plays("Toon World", { hand: ["Battle Ox"] }), false);
  assert.equal(await plays("Toon World", { hand: ["Toon Mermaid"] }), true);
  assert.equal(await plays("White Dragon Ritual", { hand: ["Paladin of White Dragon"], mine: [mon("Blue-Eyes White Dragon")] }), false);
  assert.equal(await plays("White Dragon Ritual", { hand: ["Paladin of White Dragon"], mine: [ox] }), true);
  assert.equal(await plays("Dragon Treasure", { mine: [ox] }), false);
});

// The CPU is player 1, with a Set trap or two; player 0 moves as `act` says and otherwise passes.
async function against(setup, act = () => null, rules = "MODE_GOAT") {
  const at = ([team, name, location, position = Pos.FACEDOWN_DEFENSE], i) => ({ team, code: id(name), location, sequence: location === Loc.GRAVE ? 0 : setup.slice(0, i).filter((x) => x[0] === team && x[2] === location).length, position });
  const bot = bots(1)[1], used = [];
  let last = null;
  const ask = [async (m, ctx) => {
    last = ctx.view;
    const mine = act(m, ctx.view);
    if (mine) return mine;
    if (m.type === M.SELECT_IDLECMD) return { type: 1, action: m.to_ep ? Idle.TO_EP : Idle.TO_BP, index: null };
    if (m.type === M.SELECT_CHAIN) return { type: 8, index: m.forced ? 0 : null };
    return bot(m, ctx);
  }, async (m, ctx) => {
    const a = await bot(m, ctx);
    if (m.type === M.SELECT_CHAIN && a.index !== null) used.push(data.cards[m.selects[a.index].code].name);
    return a;
  }];
  const r = await (await createDuel({ data, decks: [forty("Mystical Elf"), forty("Mystical Elf")], setup: setup.map(at), rules, ask, seed: 1, limits: { turns: 1, stepsPerTurn: 300 } })).run();
  assert.deepEqual(r.problems, []);
  return { used, lp: r.lp, view: last };
}

test("the CPU doesn't use a card that would be negated", async () => {
  // Trap Hole answers the Normal Summon of Battle Ox, unless a card negates it.
  const summon = () => { let done = false; return (m) => (m.type === M.SELECT_IDLECMD && !done && m.summons.length ? (done = true, idle(Idle.SELECT_SUMMON)) : null); };
  const board = [[0, "Battle Ox", Loc.HAND], [1, "Trap Hole", Loc.SZONE]];
  assert.deepEqual((await against(board, summon())).used, ["Trap Hole"]);
  assert.deepEqual((await against([...board, [0, "Royal Decree", Loc.SZONE, Pos.FACEUP_ATTACK]], summon())).used, []);
  // A Set Royal Decree does nothing yet.
  assert.deepEqual((await against([...board, [0, "Royal Decree", Loc.SZONE]], summon())).used, ["Trap Hole"]);
});

test("the CPU knows a Trap Stun still holds after it has left", async () => {
  let step = 0;
  const act = (m) => {
    if (m.type === M.SELECT_IDLECMD && step === 0 && m.activates.length) { step = 1; return idle(Idle.SELECT_ACTIVATE); }
    if (m.type === M.SELECT_IDLECMD && step === 1 && m.summons.length) { step = 2; return idle(Idle.SELECT_SUMMON); }
    return null;
  };
  const r = await against([[0, "Trap Stun", Loc.SZONE], [0, "Battle Ox", Loc.HAND], [1, "Trap Hole", Loc.SZONE]], act, "MODE_MR1");
  assert.equal(step, 2);
  assert.deepEqual(r.used, []);
  assert.deepEqual(r.view.resolved, [{ code: id("Trap Stun"), player: 0 }]);
});

test("the CPU doesn't Set a card with Dust Tornado for a Heavy Storm to destroy", async () => {
  // It answers our Spell with Dust Tornado, which then offers to Set a card from its hand.
  const answer = async (spell, ...hand) => {
    let done = false;
    const act = (m) => (m.type === M.SELECT_IDLECMD && !done && m.activates.length ? (done = true, idle(Idle.SELECT_ACTIVATE)) : null);
    const r = await against([[0, spell, Loc.HAND], [1, "Dust Tornado", Loc.SZONE], ...hand.map((name) => [1, name, Loc.HAND])], act);
    assert.deepEqual(r.used, ["Dust Tornado"]);
    assert.deepEqual(r.view.pending, [], "nothing is left to happen after the chain");
    const names = (list) => list.filter((c) => c?.code && data.cards[c.code].type & 6).map((c) => data.cards[c.code].name).sort();
    return { set: r.view.opp.spells.filter(Boolean).length, grave: names(r.view.opp.grave), hand: r.view.opp.hand.length };
  };
  const none = await answer("Heavy Storm", "Heavy Storm", "Mirror Force");
  assert.deepEqual([none.set, none.grave], [0, ["Dust Tornado"]]);
  const one = await answer("Pot of Greed", "Heavy Storm", "Mirror Force");
  assert.deepEqual([one.set, one.grave, one.hand], [1, ["Dust Tornado"], none.hand - 1], "nothing threatens the new card");
  assert.equal((await answer("Pot of Greed", "Heavy Storm")).set, 0, "a Normal Spell gains nothing from being Set");
  const doomed = (name, player) => setIsDoomed(data, { player: 0, pending: [{ code: id(name), player }] });
  for (const [name, mine, theirs] of [["Heavy Storm", true, true], ["Judgment Dragon", true, true], ["Harpie's Feather Duster", false, true], ["Delta Crow - Anti Reverse", false, true],
    ["Gryphon's Feather Duster", true, false], ["Mystical Space Typhoon", false, false], ["Dark Hole", false, false], ["Spell Purification", false, false]])
    assert.deepEqual([doomed(name, 0), doomed(name, 1)], [mine, theirs], name);
  const choose = { type: M.SELECT_CARD, min: 1, max: 1, selects: ["Heavy Storm", "Mirror Force"].map((name, sequence) => ({ code: id(name), controller: 0, location: Loc.HAND, sequence })) };
  const view = { turn: 1, player: 0, me: { monsters: [], spells: [], hand: [] }, opp: { monsters: [], spells: [], hand: [] } };
  assert.deepEqual((await bots(1)[0](choose, { view, hint: data.system[510], retries: 0 })).indicies, [1], "a Trap before a Normal Spell");
});

test("the CPU doesn't attack into Waboku, or use an effect Skill Drain negates", () => {
  const v = { player: 0, me: { monsters: [{ code: id("Battle Ox"), disabled: true }], spells: [] }, opp: { monsters: [], spells: [] }, resolved: [] };
  const effect = (name) => negated(data, { code: id(name), location: Loc.MZONE, sequence: 0 }, v);
  assert.equal(effect("Breaker the Magical Warrior"), true);
  assert.equal(effect("Exiled Force"), false, "it has left the field by the time its effect happens");
  assert.equal(safeFromAttacks(data, v), false);
  assert.equal(safeFromAttacks(data, { ...v, resolved: [{ code: id("Waboku"), player: 1 }] }), true);
  assert.equal(safeFromAttacks(data, { ...v, resolved: [{ code: id("Waboku"), player: 0 }] }), false);
});

test("a broken card script is reported", async () => {
  const file = `c${id("Pot of Greed")}.lua`;
  const broken = { ...data, scripts: { ...data.scripts, [file]: `${data.scripts[file]}\nerror('planted')` } };
  const r = await (await createDuel({ data: broken, decks: [forty("Pot of Greed"), forty("Battle Ox")], ask: bots(1), seed: 1 })).run();
  assert.ok(r.problems.some((p) => p.includes("planted")));
});

test("a saved record replays the same duel", async () => {
  const play = async (seed) => { const events = []; const r = await (await createDuel({ data, decks: starters, ask: bots(seed), seed, onEvents: (e) => events.push(...e) })).run(); return { r, events }; };
  for (const seed of [1, 2, 3]) {
    const { r, events } = await play(seed), again = [];
    const copy = await replayDuel({ data, record: loadRecord(saveRecord(r.record)), onEvents: (e) => again.push(...e) });
    assert.deepEqual(outcome(copy), outcome(r));
    assert.deepEqual(again, events);
  }
});

test("cards set on the table before a duel are in its record, so it replays", async () => {
  const deck = { main: Array(40).fill(504700098), extra: [] }, setup = [{ team: 0, code: 759393, location: Loc.MZONE, sequence: 0, position: Pos.FACEUP_ATTACK }];
  const seen = [], rand = rng(1);
  const run = await createDuel({ data, decks: [deck, deck], setup, seed: 1, ask: [makeBot(data, rand), makeBot(data, rand)], limits: { turns: 2, stepsPerTurn: 1000 } });
  await run.run();
  await replayDuel({ data, record: loadRecord(saveRecord(run.record)), onEvents: (_, view) => seen.push(view(0).me.monsters[0]?.code) });
  assert.equal(seen[0], 759393);
});

test("a record saved in the middle of a duel replays up to that point", async () => {
  const { record, turns } = await (await createDuel({ data, decks: starters, ask: bots(1), seed: 1 })).run();
  const half = await replayDuel({ data, record: { ...record, answers: record.answers.slice(0, record.answers.length >> 1) } });
  assert.equal(half.winner, null);
  assert.ok(half.turns >= 1 && half.turns < turns);
});

test("an effect that has to be used is used at once when there is nothing to decide", async () => {
  // Each time player 0 has to use an effect: the cards offered, and the one used without asking, if any.
  const offers = async (names, askAlways = false) => {
    const setup = names.map(([name, location, position = Pos.FACEUP_ATTACK, team = 0], i) => ({ team, code: id(name), location, sequence: i, position }));
    const seen = [], bot = bots(1)[0], deck = forty("Mystical Elf");
    const ask = (m, ctx) => {
      if (m.type === M.SELECT_CHAIN && m.forced) {
        const at = dueEffect(m, data, askAlways);
        seen.push([m.selects.map((c) => data.cards[c.code].name), at === null ? null : data.cards[m.selects[at].code].name]);
      }
      if (m.type === M.SELECT_CHAIN) return { type: 8, index: m.forced ? 0 : null };
      if (m.type !== M.SELECT_IDLECMD) return bot(m, ctx);
      const steal = m.activates.findIndex((c) => c.code === id("Snatch Steal"));
      return steal < 0 ? { type: 1, action: m.to_ep ? Idle.TO_EP : Idle.TO_BP, index: null } : { type: 1, action: Idle.SELECT_ACTIVATE, index: steal };
    };
    const r = await (await createDuel({ data, decks: [deck, deck], setup, rules: "MODE_GOAT", seed: 1, ask: [ask, ask], limits: { turns: 2, stepsPerTurn: 300 } })).run();
    assert.deepEqual(r.problems, []);
    return { seen, lp: r.lp };
  };
  const golem = ["Lava Golem", Loc.MZONE], set = (name) => [name, Loc.SZONE, Pos.FACEDOWN_DEFENSE];
  const stolen = await offers([["Snatch Steal", Loc.HAND, Pos.FACEDOWN_DEFENSE], ["Battle Ox", Loc.MZONE, Pos.FACEUP_ATTACK, 1]]);
  assert.deepEqual(stolen.seen, [[["Snatch Steal"], "Snatch Steal"]]);
  assert.equal(stolen.lp[1], 9000);
  // A Set card that answers nothing is passed over, unless the player asked to be asked.
  const jar = ["Lava Golem", "Jar of Greed"];
  assert.deepEqual((await offers([golem, set("Jar of Greed")])).seen, [[jar, "Lava Golem"]]);
  assert.deepEqual((await offers([golem, set("Jar of Greed")], true)).seen, [[jar, null]]);
  assert.deepEqual((await offers([golem, golem])).seen, [[["Lava Golem", "Lava Golem"], "Lava Golem"], [["Lava Golem"], "Lava Golem"]]);
  // Different effects: the order is the player's. So is using an optional one first.
  assert.deepEqual((await offers([golem, ["Burning Land", Loc.SZONE]])).seen[0], [["Lava Golem", "Burning Land"], null]);
  assert.deepEqual((await offers([golem, ["Treeborn Frog", Loc.GRAVE]])).seen[0], [["Lava Golem", "Treeborn Frog"], null]);
});

test("a response can be taken back until its last choice, and the duel carries on as if it never was", async () => {
  // Raigeki Break: discard a card, then choose a card to destroy.
  const deck = forty("Battle Ox"), at = (team, name, location, sequence, position) => ({ team, code: id(name), location, sequence, position });
  const setup = [at(1, "Raigeki Break", Loc.SZONE, 0, Pos.FACEDOWN_DEFENSE), at(1, "Battle Ox", Loc.HAND, 0, Pos.FACEDOWN_DEFENSE),
    at(0, "Battle Ox", Loc.MZONE, 0, Pos.FACEUP_ATTACK), at(0, "Battle Ox", Loc.MZONE, 1, Pos.FACEUP_ATTACK)];
  const seen = [], events = [], answers = [], bot = makeBot(data, rng(1), { plan: false });
  let takeBacks = 2, told = null;
  const ask = (m, context) => {
    if (m.type === M.SELECT_CHAIN && !m.selects.length) return { type: 8, index: null };
    seen.push([M[m.type], context.back]);
    if (m.type === M.SELECT_CHAIN) return { type: 8, index: 0 };
    // Take it back once after the discard is paid, and once before.
    if (takeBacks === 2 && seen.length === 3 || takeBacks === 1 && seen.length === 5) { takeBacks--; return TAKE_BACK; }
    return { type: 5, indicies: [0] };
  };
  const r = await runDuel({ data, decks: [deck, deck], setup, seed: 1, human: 1, ask: [bot, ask], limits: { turns: 1, stepsPerTurn: 1000 },
    onEvents: (e) => events.push(...e), onAnswer: (a) => answers.push(a), onTakeBack: (n) => { told = n; answers.length = n; } });
  assert.deepEqual(seen.slice(0, 8), [["SELECT_CHAIN", false], ["SELECT_CARD", true], ["SELECT_CARD", true],
    ["SELECT_CHAIN", false], ["SELECT_CARD", true], ["SELECT_CHAIN", false], ["SELECT_CARD", true], ["SELECT_CARD", true]]);
  assert.notEqual(told, null);
  assert.equal(events.filter((m) => m.type === M.CHAINED).length, 1, "it was only activated to the end once");
  assert.deepEqual(answers, r.record.answers, "what the page is told matches the record");
  assert.deepEqual(r.problems, []);
  const again = [];
  assert.deepEqual(outcome(await replayDuel({ data, record: loadRecord(saveRecord(r.record)), onEvents: (e) => again.push(...e) })), outcome(r));
  assert.equal(again.filter((m) => m.type === M.CHAINING).length, 1, "the record holds nothing that was taken back");
});

// ---- Campaign rules ------------------------------------------------------------------------
const rich = () => { const s = C.newSave(data, data.starters[0]); data.opponents.forEach((o) => { s.wins[o.id] = 1; }); s.dp = 1e6; return s; };
const total = (s) => Object.values(s.owned).reduce((a, b) => a + b, 0);

test("every starter is legal at the start, and every opponent keeps to its checkpoint's ban list", () => {
  const first = C.listOf(data, data.opponents[0]);
  for (const starter of [...data.starters, ...data.openingStructures]) {
    const s = C.newSave(data, starter);
    assert.deepEqual(C.deckProblems(data, s), []);
    assert.deepEqual(C.listBreaks(data, first, C.activeDeck(s)), [], starter);
  }
  for (const o of data.opponents) {
    assert.ok(data.cards[o.face] && !o.line, o.name);
    // A boss's match deck counts with its Side Deck.
    for (const deck of [o.deck, ...(o.match ? [{ ...o.match.deck, side: o.match.side }] : [])]) {
      assert.deepEqual(C.listBreaks(data, C.listOf(data, o), deck), [], o.name);
      if (deck !== o.deck) continue;
      const owned = {}; for (const c of [...deck.main, ...deck.extra]) owned[c] = 3;
      assert.deepEqual(C.deckProblems(data, { owned }, deck), [], o.name);
    }
  }
});

test("each checkpoint has a ban list, and a deck is told what to take out for it", () => {
  assert.deepEqual(data.lists.map((l) => `${l.era}-${l.checkpoint}`), ["1-1", "1-2", "1-3", "2-1", "2-2", "2-3", "3-1", "3-2", "3-3"]);
  for (const o of data.opponents) assert.ok(C.listOf(data, o), o.name);
  const id = (name) => +Object.keys(data.cards).find((k) => data.cards[k].name === name), list = (name) => data.lists.find((l) => l.name === name);
  const raigeki = id("Raigeki"), heavy = id("Heavy Storm");
  const deck = { main: [raigeki, heavy, heavy], extra: [], side: [heavy] };
  assert.deepEqual(C.listBreaks(data, list("December 2002"), deck), [{ id: heavy, limit: 2, remove: 1 }]);
  assert.deepEqual(C.listBreaks(data, list("October 2004"), deck), [{ id: raigeki, limit: 0, remove: 1 }, { id: heavy, limit: 1, remove: 2 }]);
  assert.deepEqual(C.listBreaks(data, list("March 2011"), deck), [{ id: raigeki, limit: 0, remove: 1 }, { id: heavy, limit: 0, remove: 3 }]);
  // A card's own limit is the most any list allows.
  assert.equal(data.cards[raigeki].limit, 1);
  assert.equal(data.cards[heavy].limit, 2);
  const s = rich();
  assert.equal(C.nextList(data, s), C.listOf(data, data.opponents.at(-1)));
  s.wins = {};
  assert.equal(C.nextList(data, s).name, "December 2002");
  assert.deepEqual(C.openLists(data, s).map((l) => l.name), ["December 2002"]);
});

test("a pack costs its price and adds nine cards from its set", () => {
  const r = rng(1);
  for (const pack of data.packs) for (let i = 0; i < 300; i++) {
    const s = rich(), had = total(s), pulls = C.openPack(data, s, pack, r);
    assert.equal(pulls.length, C.PACK_SIZE);
    assert.equal(s.dp, 1e6 - C.PACK_PRICE);
    assert.equal(total(s), had + C.PACK_SIZE);
    assert.ok(pulls.every((c) => data.sets[pack.set].some((x) => x.id === c.id)));
    assert.ok(pulls.slice(0, -1).every((c) => c.tier === "common") && pulls.at(-1).tier !== "common");
  }
});

test("a pack that is locked or too expensive changes nothing", () => {
  const poor = rich(); poor.dp = C.PACK_PRICE - 1;
  const fresh = C.newSave(data, data.starters[0]), locked = data.packs.find((p) => p.after > 0);
  for (const [s, pack] of [[poor, data.packs[0]], [fresh, locked]]) {
    const before = structuredClone(s);
    assert.equal(C.openPack(data, s, pack, rng(1)), null);
    assert.deepEqual(s, before);
  }
});

test("packs bought together show each card once, and never more than the player can pay for", () => {
  const pack = data.packs[0], s = C.newSave(data, data.starters[0]), r = rng(3);
  s.dp = 2550;
  assert.equal(C.packsAffordable(data, s, pack), 25);
  for (const n of [0, 26, 1.5, NaN]) assert.equal(C.buyPacks(data, s, pack, n, r), null);
  assert.equal(s.dp, 2550);
  const owned = { ...s.owned }, got = C.buyPacks(data, s, pack, 25, r);
  assert.equal(s.dp, 50);
  assert.equal(new Set(got.map((p) => p.id)).size, got.length);
  assert.equal(got.reduce((n, p) => n + p.copies, 0), 25 * C.PACK_SIZE);
  for (const p of got) {
    assert.equal(s.owned[p.id], (owned[p.id] ?? 0) + p.copies);
    assert.equal(p.isNew, !owned[p.id]);
  }
});

test("special packs can be bought only while they have cards left", () => {
  const s = rich(), r = rng(4);
  for (const o of data.opponents) s.wins[o.id] = 1;
  const pack = { set: "Special", era: 1 }, list = data.extras[1].special, most = Math.ceil(list.length / C.SPECIAL_SIZE);
  assert.equal(C.packsAffordable(data, s, pack), most);
  assert.equal(C.buyPacks(data, s, pack, most, r).length, list.length);
  assert.equal(C.packsAffordable(data, s, pack), 0);
  assert.equal(C.buyPacks(data, s, pack, 1, r), null);
});

test("later rarities and sets without every rarity work", () => {
  assert.deepEqual(["Ultimate Rare", "Ghost Rare", "Gold Rare", "Secret Rare", "Super Rare", "Rare", "Common", "Short Print"].map(C.tierOf),
    ["ultra", "secret", "ultra", "secret", "super", "rare", "common", "common"]);
  const set = data.sets[data.packs[0].set], r = rng(1);
  for (const keep of [/Common|Print/, /Common|Print|^Rare/, /Common|Print|Ultra/]) {
    const d = { ...data, sets: { ...data.sets, X: set.filter((c) => keep.test(c.rarity)) } }, s = rich();
    for (let i = 0; i < 500; i++) assert.equal(C.openPack(d, s, { set: "X", after: 0 }, r).length, C.PACK_SIZE);
  }
  assert.throws(() => C.openPack({ ...data, sets: { ...data.sets, X: set.slice(0, 3) } }, rich(), { set: "X", after: 0 }, r), /too few commons/);
});

test("each copy of a card past the third is turned into DP, once", () => {
  const s = rich(), r = rng(2);
  for (let i = 0; i < 200; i++) C.openPack(data, s, data.packs[0], r);
  const before = structuredClone(s), turned = C.convertExtras(data, s);
  assert.ok(turned.count > 0);
  assert.equal(turned.count, turned.cards.reduce((n, c) => n + c.copies, 0));
  assert.equal(s.dp, before.dp + turned.dp);
  assert.equal(total(s), total(before) - turned.count);
  assert.deepEqual(C.deckProblems(data, s), []);
  for (const [c, n] of Object.entries(before.owned)) assert.equal(s.owned[c], Math.min(n, 3));
  const after = structuredClone(s);
  assert.deepEqual(C.convertExtras(data, s), { count: 0, dp: 0, cards: [] });
  assert.deepEqual(s, after);
});

test("extra copies pay by rarity, and the decks keep their three", () => {
  const s = C.newSave(data, data.starters[0]), [id] = C.activeDeck(s).main, price = C.TIERS[C.cardTier(data, s, id)].sell, dp = s.dp;
  C.addDeck(s, 0);
  for (const deck of s.decks) deck.main = [...deck.main.filter((x) => x !== id), id, id, id];
  s.owned[id] = 5;
  assert.deepEqual(C.convertExtras(data, s), { count: 2, dp: 2 * price, cards: [{ id, copies: 2 }] });
  assert.equal(s.owned[id], 3);
  assert.equal(s.dp, dp + 2 * price);
  for (const deck of s.decks) assert.equal(C.inDeck(s, id, deck), 3);
});

test("the collection counts what the campaign sells", () => {
  const s = C.newSave(data, data.starters[0]), all = C.progress(data, s);
  assert.equal(all.total, 4515);
  assert.equal(C.progress(data, s, data.starters[0]).have, C.progress(data, s, data.starters[0]).total);
});

test("searching by name forgives slips and puts the closest first", () => {
  const found = (text) => C.findCards(data, text).map((id) => data.cards[id].name);
  assert.equal(found("Dark Magician")[0], "Dark Magician");
  for (const typed of ["dark magican", "dakr magician", "magician dark"]) assert.ok(found(typed).slice(0, 3).includes("Dark Magician"), typed);
  assert.equal(found("blue eyes white dragon")[0], "Blue-Eyes White Dragon");
  assert.equal(found("blueeys white")[0], "Blue-Eyes White Dragon");
  assert.ok(!found("dark magican").includes("Dark Magic Attack"));
  assert.deepEqual(found("  "), []);
  assert.deepEqual(found("qqqqzz"), []);
});

test("a campaign can start with a structure deck of the first year, with every copy", () => {
  assert.deepEqual(data.openingStructures.map((set) => data.structures.find((d) => d.set === set).code), ["SD1", "SD2", "SD3", "SD4", "SD5"]);
  for (const set of data.openingStructures) {
    const deck = data.structures.find((d) => d.set === set), s = C.newSave(data, set);
    assert.equal(C.activeDeck(s).name, deck.title);
    assert.deepEqual([...C.activeDeck(s).main].sort(), [...deck.cards].sort());
    assert.equal(total(s), deck.cards.length);
    assert.ok(data.strengths[set], deck.title);
    s.dp = 1e6; s.wins[C.gateOf(data, deck).id] = 1;
    assert.ok(!C.buyStructure(data, s, deck), "not sold again");
  }
});

test("a structure deck is sold once the boss of the checkpoint before its year is beaten", () => {
  const released = new Map(readFileSync("releases.csv", "utf8").split(/\r?\n/).map((l) => l.split(",")));
  const checkpoints = [1, 2, 3].flatMap((era) => [1, 2, 3].map((c) => [era, c])); // one for each year from 2002
  assert.equal(data.structures.length, 19);
  for (const d of data.structures) {
    const date = released.get(d.code), year = +date.slice(0, 4);
    assert.equal(d.era, date < released.get("TLM") ? 1 : date < released.get("TDGS") ? 2 : 3, d.title);
    assert.deepEqual(d.after, checkpoints[Math.min(year - 2003, 7)], d.title); // 2011 takes the 2009-10 checkpoint
  }
  const s = { ...C.newSave(data, data.starters[0]), dp: 1e6 }, deck = data.structures[0], boss = C.gateOf(data, deck);
  assert.equal(boss.id, "founder");
  assert.ok(!C.structureOpen(data, s, deck) && !C.buyStructure(data, s, deck));
  s.wins[boss.id] = 1;
  const before = { ...s.owned }, stamping = deck.cards.filter((id) => data.cards[id].name === "Stamping Destruction");
  assert.ok(C.buyStructure(data, s, deck));
  assert.equal(s.dp, 1e6 - C.STRUCTURE_PRICE);
  assert.equal(s.owned[stamping[0]], (before[stamping[0]] ?? 0) + 3, "every copy");
  assert.equal(Object.values(s.owned).reduce((a, b) => a + b), Object.values(before).reduce((a, b) => a + b) + 40);
  assert.ok(!C.buyStructure(data, s, deck), "once only");
  assert.ok(C.parseSave(data, JSON.stringify(s)).starters.includes(deck.set));
});

test("a GX or 5D's starter deck is sold once the boss of the year before is beaten", () => {
  const checkpoints = [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2]];
  const released = [2006, 2007, 2007, 2008, 2009, 2010];
  assert.deepEqual(data.laterStarters.map((d) => d.after), released.map((year) => checkpoints[year - 2003]));
  const s = { ...C.newSave(data, data.starters[0]), dp: 1e6 };
  for (const deck of data.laterStarters) assert.ok(!C.starterOpen(data, s, deck.set) && !C.buyStarter(data, s, deck.set), deck.set);
  for (const deck of data.laterStarters) {
    s.wins[C.gateOf(data, deck).id] = 1;
    assert.ok(C.buyStarter(data, s, deck.set) && !C.buyStarter(data, s, deck.set), deck.set);
  }
  assert.equal(s.dp, 1e6 - data.laterStarters.length * C.STARTER_PRICE);
  assert.ok(C.starterOpen(data, s, data.starters[1]));
});

test("the shop's groups hold every pack once, each in the order the packs unlock", () => {
  const groups = Object.keys(C.ERAS).flatMap((era) => C.packGroups(data, +era).map(([label, packs]) => ({ era: +era, label, packs })));
  const sets = (packs) => packs.map((p) => p.set).sort();
  assert.deepEqual(sets(groups.flatMap((g) => g.packs)), sets(C.allPacks(data)));
  for (const { era, label, packs } of groups) for (const [i, p] of packs.entries()) {
    assert.equal(p.era, era, p.set);
    assert.ok(!i || packs[i - 1].after <= p.after, `${label}: ${p.set} unlocks before the pack listed ahead of it`);
  }
});
test("every other pack opens as its kind is made up, costs more than it can be sold back for, and dates from its release", () => {
  const rows = readFileSync("releases.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
  const released = new Map(rows.map(([number, date]) => [number, date]));
  const boosters = data.packs.map((p) => ({ ...p, date: released.get(p.code) }));
  const r = rng(5), s = { ...C.newSave(data, data.starters[0]), dp: 1e9 };
  data.opponents.forEach((o) => { s.wins[o.id] = 1; });
  assert.equal(data.otherPacks.length, 32);
  for (const pack of data.otherPacks) {
    const date = released.get(pack.code), before = boosters.filter((b) => b.date <= date).at(-1);
    assert.deepEqual([pack.after, pack.era], [before.after, before.era], `${pack.set}, released ${date}`);
    const { size, price, fixed } = C.formatOf(pack), dp = s.dp;
    for (let i = 0; i < 100; i++) {
      const pulls = C.openPack(data, s, pack, r);
      assert.equal(pulls.length, size, pack.set);
      assert.equal(new Set(pulls.slice(0, -1).map((p) => p.id)).size, size - 1, `${pack.set}: a card twice`);
      for (const [tier, n] of Object.entries(fixed ?? {})) assert.ok(pulls.filter((p) => p.tier === tier).length >= n, `${pack.set}: ${tier}`);
    }
    assert.equal(s.dp, dp - 100 * price);
    // The most a pack can give back: every card a spare, each at the dearest tier its place can hold.
    const has = (tier) => data.sets[pack.set].some((c) => C.tierOf(c.rarity) === tier);
    const best = fixed ? Object.entries(fixed).reduce((sum, [tier, n]) => sum + n * C.TIERS[tier].sell, 0) : null;
    const expected = best ?? (size - 1) * C.TIERS.common.sell + Object.entries(C.TIERS).reduce((sum, [tier, t]) => sum + (has(tier) ? (t.slot ?? 0) * t.sell : 0), 0);
    assert.ok(expected < price, `${pack.set}: ${expected} DP back for ${price}`);
  }
});

test("every card can be had in the campaign, each era from its own opponents", () => {
  const s = C.newSave(data, data.starters[0]), r = rng(1);
  const sold = new Set([...data.starters, ...[...data.laterStarters, ...C.allPacks(data), ...data.structures].map((x) => x.set)].flatMap((set) => data.sets[set].map((c) => c.id)));
  for (const era of [1, 2, 3]) assert.deepEqual(data.extras[era].special.filter((id) => sold.has(id)), [], "a special pack holds only what nothing else sells");
  const missing = (era) => Object.values(data.cards).filter((c) => c.era === era && !(c.type & 0x4000) && c.id !== data.reward && !sold.has(c.id) && !s.owned[c.id]).map((c) => c.name);
  for (const era of [1, 2, 3]) {
    assert.ok(C.eraOpen(data, s, era));
    if (era < 3) assert.ok(!C.eraOpen(data, s, era + 1));
    for (const o of data.opponents.filter((o) => o.era === era)) { assert.ok(C.opponentOpen(data, s, o), o.name); s.wins[o.id] = 1; C.winCards(data, s, o, true, r); }
    for (let i = 0; i < 200; i++) { s.dp = C.PACK_PRICE; C.openSpecial(data, s, era, r); C.winCards(data, s, data.opponents.find((o) => o.era === era), false, r); }
    assert.deepEqual(missing(era), []);
  }
  assert.ok(s.owned[data.reward], "the last opponent gives the final reward");
  assert.equal(C.progress(data, s).total, 1620 + 1217 + 1678);
});

test("a first win brings 3 cards however few promos are left, and only the era's last opponent gives its prizes", () => {
  const s = C.newSave(data, data.starters[0]), r = rng(2);
  for (const o of data.opponents) {
    const { tournament, promo, prize } = data.extras[o.era], last = o === data.opponents.filter((x) => x.era === o.era).at(-1);
    // From the second era on, no promos or tournament cards are left at all.
    if (o.era > 1) for (const id of [...tournament, ...promo]) s.owned[id] = 1;
    const before = { ...s.owned }, won = C.winCards(data, s, o, true, r), rest = won.filter((id) => !prize.includes(id));
    assert.equal(rest.length, 3, o.name);
    assert.equal(won.length - rest.length, last ? prize.length : 0, o.name);
    assert.equal(new Set(won).size, won.length, o.name);
    for (const id of won) assert.ok(!before[id] && data.cards[id].era === o.era && !(data.cards[id].type & 0x4000), data.cards[id].name);
  }
  assert.deepEqual(C.winCards(data, s, data.opponents.at(-1), false, r), [], "a repeat win isn't topped up");
});

test("each era has three checkpoints of ten, nine opponents and then a boss who opens alone", () => {
  assert.equal(data.opponents.length, 90);
  data.opponents.forEach((o, i) => {
    assert.deepEqual([o.era, o.checkpoint], [1 + Math.floor(i / 30), 1 + Math.floor((i % 30) / 10)], o.name);
    assert.equal(!!o.bestOf, i % 10 === 9, o.name);
    if (o.bestOf) assert.equal(data.opponents.filter((x) => x.tier === o.tier).length, 1, `${o.name} opens alone`);
    if (i) assert.ok(o.tier >= data.opponents[i - 1].tier, o.name);
  });
  assert.equal(new Set(data.opponents.map((o) => o.id)).size, 90);
  assert.equal(new Set(data.opponents.map((o) => o.name)).size, 90);
});

test("all nine of a checkpoint must be beaten before its boss opens", () => {
  const s = C.newSave(data, data.starters[0]), boss = data.opponents[9], nine = data.opponents.slice(0, 9);
  assert.equal(C.stillToBeat(data, s, boss), 9);
  for (const o of nine) {
    assert.ok(C.opponentOpen(data, s, o), o.name);
    assert.ok(!C.opponentOpen(data, s, boss), o.name);
    s.wins[o.id] = 1;
  }
  assert.ok(C.opponentOpen(data, s, boss));
  assert.equal(C.nextOpponent(data, s), boss);
});

test("a deck before a boss uses no card from a later checkpoint", () => {
  // The boosters of each checkpoint, in the order they are listed.
  const sizes = [[4, 5, 5], [5, 5, 3], [4, 4, 4]], last = new Map(); // card -> the first checkpoint it is out by
  let n = 0;
  sizes.forEach((era, e) => era.forEach((count, c) => {
    for (const pack of data.packs.slice(n, n + count)) for (const { id } of data.sets[pack.set]) if (!last.has(id)) last.set(id, e * 3 + c);
    n += count;
  }));
  assert.equal(n, data.packs.length);
  for (const set of data.starters) for (const { id } of data.sets[set]) if (!(last.get(id) < 3)) last.set(id, /Yugi$|Kaiba$/.test(set) ? 0 : 1);
  for (const o of data.opponents.filter((o) => !o.bestOf)) {
    const at = (o.era - 1) * 3 + o.checkpoint - 1;
    const late = [...o.deck.main, ...o.deck.extra].filter((id) => data.cards[id].era > o.era || last.get(id) > at);
    assert.deepEqual([...new Set(late)].map((id) => data.cards[id].name), [], o.name);
  }
});

test("no opponent holds a Synchro Monster whose named Tuner isn't in the deck", () => {
  const dead = [];
  for (const o of data.opponents) for (const deck of [o.deck, o.match?.deck].filter(Boolean)) {
    const names = new Set(deck.main.map((id) => data.cards[id].name));
    for (const id of deck.extra) {
      const tuner = data.cards[id].desc.match(/^"([^"]+)" \+ /)?.[1];
      if (data.cards[id].type & 0x2000 && tuner && !names.has(tuner)) dead.push(`${o.name}: ${data.cards[id].name} needs ${tuner}`);
    }
  }
  assert.deepEqual([...new Set(dead)], []);
});

test("a save from a smaller campaign keeps what it had open", () => {
  // Version 1 is from when a checkpoint had four opponents before its boss.
  const read = (...ids) => C.parseSave(data, JSON.stringify({ ...C.newSave(data, data.starters[0]), version: 1, wins: Object.fromEntries(ids.map((id) => [id, 1])) }));
  const find = (id) => data.opponents.find((o) => o.id === id), open = (s, id) => C.opponentOpen(data, s, find(id));
  const pack = (s, code) => C.packOpen(data, s, data.packs.find((p) => p.code === code));
  // Stuck at the first boss: still open, with every new opponent before it, and it is still next.
  const stuck = read("pim", "bramble", "vesper", "cog");
  assert.equal(stuck.version, 2);
  assert.ok(data.opponents.slice(0, 10).every((o) => C.opponentOpen(data, stuck, o)));
  assert.equal(C.nextOpponent(data, stuck).id, "ovid");
  assert.ok(pack(stuck, "PSV") && !pack(stuck, "LON") && !C.eraOpen(data, stuck, 2));
  // Part way to a boss: what was open stays open, and the boss waits for all nine.
  const early = read("pim", "bramble", "vesper");
  assert.ok(open(early, "cog") && !open(early, "ovid") && pack(early, "PSV"));
  // A boss beaten, with opponents before it never met: everything past it stays open.
  const gx = read("pim", "founder", "otto", "headmaster");
  assert.ok(C.eraOpen(data, gx, 3) && open(gx, "dot") && open(gx, "fen") && !open(gx, "jackdaw"));
  assert.ok(pack(gx, "TDGS"));
  // A save that beat nobody starts like a new one.
  assert.equal(read().kept, undefined);
  // Read a second time, nothing changes.
  assert.deepEqual(C.parseSave(data, JSON.stringify(stuck)), stuck);
});

test("deck problems name what is wrong", () => {
  const s = rich(), deck = C.activeDeck(s), [first] = deck.main;
  assert.match(C.deckProblems(data, s, { main: deck.main.slice(0, 39), extra: [] })[0], /Add 1 more card /);
  const four = { main: [...deck.main.filter((c) => c !== first), first, first, first, first], extra: [] };
  assert.ok(C.deckProblems(data, s, four).some((p) => /limit is/.test(p)));
  assert.ok(C.deckProblems(data, s, four).some((p) => /you own/.test(p)));
});

test("duel rewards: first win, repeat win, loss", () => {
  const s = C.newSave(data, data.starters[0]), o = data.opponents[0];
  assert.deepEqual(C.recordDuel(s, o, true), { first: true, dp: o.first });
  assert.deepEqual(C.recordDuel(s, o, true), { first: false, dp: o.repeat });
  assert.deepEqual(C.recordDuel(s, o, false), { first: false, dp: C.LOSS_DP });
  assert.equal(s.dp, C.START_DP + o.first + o.repeat + C.LOSS_DP);
  assert.deepEqual([s.wins[o.id], s.losses], [2, 1]);
});

test("prestige starts the campaign over, keeps the cards and adds 10% a level to duel DP", () => {
  const s = C.newSave(data, data.starters[0]), [o] = data.opponents;
  s.wins = Object.fromEntries(data.opponents.slice(1).map((x) => [x.id, 1]));
  assert.equal(C.prestige(data, s), false, "one opponent is still to be beaten");
  s.wins[o.id] = 1;
  s.decks[0].list = C.listKey(data.lists.at(-1));
  const { owned, dp } = structuredClone(s);
  assert.ok(C.prestige(data, s));
  assert.deepEqual([s.prestige, s.wins, s.decks[0].list, s.dp], [1, {}, null, dp]);
  assert.deepEqual(s.owned, owned);
  assert.equal(C.nextOpponent(data, s), o);
  assert.equal(C.opponentOpen(data, s, data.opponents.at(-1)), false);
  assert.deepEqual(C.recordDuel(s, o, true), { first: true, dp: Math.round(o.first * 11 / 10) });
  s.prestige = 3;
  assert.equal(C.recordDuel(s, o, false).dp, C.LOSS_DP * 13 / 10);
  assert.equal(C.recordDuel(s, o, true, true).dp, Math.round((1 + C.MATCH_BONUS) * o.repeat * 13 / 10));
  assert.equal(C.parseSave(data, JSON.stringify(s)).prestige, 3);
  assert.throws(() => C.parseSave(data, JSON.stringify({ ...s, prestige: "9" })));
});

test("infinite DP pays for anything and leaves the real DP alone", () => {
  const s = { ...rich(), dp: 0, infinite: true }, r = rng(3), pack = data.packs[0];
  assert.equal(C.packsAffordable(data, s, pack), C.INFINITE_PACKS);
  assert.ok(C.buyPacks(data, s, pack, C.INFINITE_PACKS, r));
  assert.equal(C.buyPacks(data, s, pack, C.INFINITE_PACKS + 1, r), null);
  assert.ok(C.openSpecial(data, s, 1, r));
  assert.ok(C.buyStructure(data, s, data.structures[0]));
  assert.ok(C.buyStarter(data, s, data.starters[1]));
  assert.ok(C.buyCard(data, s, C.activeDeck(s).main[0]));
  assert.equal(s.dp, 0);
  assert.equal(C.parseSave(data, JSON.stringify(s)).infinite, true);
  delete s.infinite;
  assert.equal(C.packsAffordable(data, s, pack), 0);
  assert.equal(C.buyCard(data, s, C.activeDeck(s).main[0]), false);
});

test("a match against a boss pays more than one duel, and one duel is enough to move on", () => {
  const boss = data.opponents.find((o) => o.bestOf), next = data.opponents[data.opponents.indexOf(boss) + 1];
  const s = C.newSave(data, data.starters[0]), bonus = C.MATCH_BONUS * boss.repeat;
  for (const o of data.opponents.slice(0, data.opponents.indexOf(boss))) s.wins[o.id] = 1;
  assert.equal(C.opponentOpen(data, s, next), false);
  assert.deepEqual(C.recordDuel(s, boss, true), { first: true, dp: boss.first });
  assert.equal(C.opponentOpen(data, s, next), true);
  assert.deepEqual(C.recordDuel(s, boss, true, true), { first: false, dp: boss.repeat + bonus });
  delete s.wins[boss.id];
  assert.deepEqual(C.recordDuel(s, boss, true, true), { first: true, dp: boss.first + bonus });
  assert.deepEqual(C.recordDuel(s, boss, false, true), { first: false, dp: C.LOSS_DP });
});

test("a won match brings 10 more unowned cards of the boss's era than a won duel", () => {
  for (const boss of data.opponents.filter((o) => o.bestOf)) for (const first of [true, false]) {
    const s = C.newSave(data, data.starters[0]), before = { ...s.owned };
    const duel = C.winCards(data, structuredClone(s), boss, first, rng(3));
    const won = C.winCards(data, s, boss, first, rng(3), true);
    assert.equal(won.length, duel.length + 10, boss.name);
    assert.equal(new Set(won).size, won.length, boss.name);
    for (const id of won) assert.ok(!before[id] && data.cards[id].era === boss.era && !(data.cards[id].type & 0x4000), data.cards[id].name);
  }
});

test("every card but a Token has a picture linked", () => {
  assert.deepEqual(Object.values(data.cards).filter((c) => !(c.type & 0x4000) && !c.img).map((c) => c.name), []);
});

test("won cards are told apart: the duel's, the match's and the era's prize", () => {
  const boss = data.opponents.filter((o) => o.era === 3).at(-1), { tournament, promo, prize } = data.extras[3];
  const s = C.newSave(data, data.starters[0]);
  for (const id of [...tournament, ...promo]) s.owned[id] = 1;
  const won = C.wonCards(data, s, boss, true, rng(4), true);
  assert.deepEqual([won.win.length, won.match.length], [3, 10]);
  assert.deepEqual([...won.chapter].sort((a, b) => a - b), [...prize].sort((a, b) => a - b));
  const again = C.wonCards(data, s, boss, false, rng(4));
  assert.deepEqual([again.match, again.chapter], [[], []]);
});

test("a save survives a round trip, and damaged ones are refused", () => {
  const s = rich();
  assert.deepEqual(C.parseSave(data, JSON.stringify(s)), s);
  const damage = (f) => { const x = structuredClone(s); f(x); return JSON.stringify(x); };
  for (const text of ["null", "{}", "not json", damage((x) => { x.version = 3; }), damage((x) => { x.dp = "lots"; }), damage((x) => { delete x.decks; }), damage((x) => { x.decks = []; }), damage((x) => { x.active = 1; }), damage((x) => { delete x.decks[0].name; }), damage((x) => { x.owned[1] = 1; }), damage((x) => { x.decks[0].main.push(1); })])
    assert.throws(() => C.parseSave(data, text));
});

test("a match is won with two games, and a drawn or broken game counts for neither", () => {
  const m = C.newMatch(3);
  assert.deepEqual([C.recordGame(m, "loss").winner, C.whoChooses(m)], [null, "you"]);
  assert.deepEqual([C.recordGame(m, "draw").wins, C.whoChooses(m)], [[0, 1], undefined]);
  assert.deepEqual([C.recordGame(m, "stuck").wins, m.winner], [[0, 1], null]);
  assert.deepEqual([C.recordGame(m, "win").winner, C.whoChooses(m), m.game], [null, false, 5]);
  assert.equal(C.recordGame(m, "win").winner, "win");
  assert.equal(C.recordGame(C.newMatch(3), "loss", true).winner, "loss", "a card that wins the match does so at once");
});

test("side decking moves cards to and from the Side Deck, and a boss's swap leaves its deck's sizes alone", () => {
  const fusion = id("Flame Swordsman"), deck = { main: [id("Mystical Elf"), id("Raigeki")], extra: [fusion], side: [id("Dark Hole")] };
  const out = C.moveSide(data, deck, "extra", fusion);
  assert.deepEqual([out.extra, out.side, C.sideBalance(deck, out)], [[], [id("Dark Hole"), fusion], { main: 0, extra: -1 }]);
  assert.deepEqual(C.moveSide(data, out, "side", fusion).extra, [fusion], "a Fusion Monster goes back to the Extra Deck");
  assert.equal(deck.side.length, 1, "the deck it came from is left alone");
  for (const { name, match } of data.opponents.filter((x) => x.match?.swap)) {
    const sided = C.swapSide(data, { ...match.deck, side: match.side }, match.swap);
    assert.deepEqual(C.sideBalance(match.deck, sided), { main: 0, extra: 0 }, name);
    assert.notDeepEqual(sided.main, match.deck.main, name);
  }
  for (const name of ["Jaden (Graduating)", "Yusei (Grand Prix)"]) assert.equal(data.opponents.find((o) => o.name === name).bestOf, 3, name);
});

test("storage holds the copies outside the deck, filtered and sorted; the Side Deck counts towards the limit", () => {
  const { KINDS, NO_FILTERS, inDeck, newSave, parseSave, storage } = C;
  const s = newSave(data, data.starters[0]), deck = C.activeDeck(s), [id] = deck.main;
  const spare = () => storage(data, s).filter(([, n]) => n);
  assert.equal(storage(data, s).length, Object.keys(s.owned).length, "a card stays in storage with every copy in the deck");
  assert.deepEqual(spare(), []);
  deck.main.shift(); deck.side.push(id);
  assert.equal(inDeck(s, id), 1);
  assert.deepEqual(spare(), []);
  deck.side.pop();
  assert.deepEqual(spare(), [[id, 1]]);
  s.owned = Object.fromEntries(data.sets[data.packs[0].set].map((c) => [c.id, 2]));
  Object.assign(deck, { main: [], extra: [], side: [] });
  const cards = (f) => storage(data, s, { ...NO_FILTERS, ...f }).map(([c]) => data.cards[c]);
  const all = cards({});
  assert.ok(all.length > 100);
  for (const [type, kinds] of Object.entries(KINDS)) for (const kind of Object.keys(kinds)) assert.ok(cards({ kind: `${type}:${kind}` }).every((c) => c.type & type), `${kind} ${type}`);
  assert.ok(cards({ type: 2 }).every((c) => c.type & 2));
  assert.ok(cards({ level: 4 }).length && cards({ level: 4 }).every((c) => c.type & 1 && (c.level & 0xff) === 4));
  const atk = cards({ sort: "atk" }), turned = cards({ sort: "atk", reverse: true }), monsters = atk.filter((c) => c.type & 1);
  assert.deepEqual(monsters.map((c) => c.atk), monsters.map((c) => c.atk).sort((a, b) => b - a));
  assert.equal(turned[0].atk, Math.min(...monsters.map((c) => c.atk)));
  assert.ok(!(atk.at(-1).type & 1) && !(turned.at(-1).type & 1), "cards without ATK stay last");
  assert.deepEqual(cards({ sort: "name" }).map((c) => c.name), all.map((c) => c.name).sort((a, b) => a.localeCompare(b)));
  assert.equal(cards({ search: "blue-eyes white" })[0].name, "Blue-Eyes White Dragon");
});

test("a save from before there were several decks keeps its deck", () => {
  const now = C.newSave(data, data.starters[0]), { main, extra } = C.activeDeck(now), { decks, active, ...rest } = now;
  for (const deck of [{ main, extra, side: [main[0]] }, { main, extra }]) {
    const read = C.parseSave(data, JSON.stringify({ ...rest, deck }));
    assert.deepEqual(read.decks, [{ name: "Deck 1", list: null, main, extra, side: deck.side ?? [] }]);
    assert.equal(read.active, 0);
    assert.equal("deck" in read, false);
  }
});

test("a save keeps a card that has changed number", () => {
  const s = C.newSave(data, data.starters[0]), [old, now] = Object.entries(data.renumbered)[0].map(Number);
  s.owned[old] = 2; s.owned[now] = 1; C.activeDeck(s).side.push(old);
  const read = C.parseSave(data, JSON.stringify(s));
  assert.equal(read.owned[now], 3);
  assert.equal(old in read.owned, false);
  assert.deepEqual(C.activeDeck(read).side, [now]);
});

test("decks are added, copied, renamed and deleted, and one always duels", () => {
  const s = C.newSave(data, data.starters[0]), first = C.activeDeck(s);
  assert.equal(C.deleteDeck(s, 0), false, "the last deck stays");
  const copy = C.addDeck(s, 0), empty = C.addDeck(s);
  assert.deepEqual(s.decks.map((d) => d.name), [first.name, `${first.name} 2`, "New deck"]);
  assert.deepEqual(s.decks[copy].main, first.main);
  s.decks[copy].main.pop();
  assert.equal(s.decks[copy].main.length, first.main.length - 1, "a copy is its own deck");
  assert.deepEqual(s.decks[empty].main, []);
  assert.equal(C.renameDeck(s, empty, `  ${first.name} `), false, "names don't repeat");
  assert.equal(C.renameDeck(s, empty, "   "), false);
  assert.equal(C.renameDeck(s, empty, "x".repeat(40)), true);
  assert.equal(s.decks[empty].name.length, C.NAME_MAX);
  s.active = empty;
  C.deleteDeck(s, 0);
  assert.equal(C.activeDeck(s).name, "x".repeat(C.NAME_MAX), "deleting another deck doesn't change who duels");
  C.deleteDeck(s, s.active);
  assert.equal(s.active, 0);
  while (C.addDeck(s) !== null);
  assert.equal(s.decks.length, C.DECKS_MAX);
  assert.deepEqual(C.parseSave(data, JSON.stringify(s)), s);
});

test("a deck is built to its own ban list, or to the next opponent's", () => {
  const s = rich(), deck = C.activeDeck(s), [first, second] = data.lists;
  assert.equal(C.deckList(data, s, deck), C.nextList(data, s));
  deck.list = C.listKey(second);
  assert.equal(C.deckList(data, s, deck), second);
  deck.list = "no-such-list";
  assert.equal(C.deckList(data, s, deck), C.nextList(data, s));
  assert.notEqual(C.listKey(first), C.listKey(second));
});

test("every card a duel can give has a rarity to show", () => {
  for (const era of [1, 2, 3]) for (const [kind, ids] of Object.entries(data.extras[era]))
    if (kind !== "special") for (const id of ids) assert.ok(C.TIERS[C.wonTier(data, id)], data.cards[id].name);
  assert.equal(C.wonTier(data, +Object.keys(data.cards).find((id) => data.cards[id].name === "Slifer the Sky Dragon")), "secret"); // listed as "Promo" alone
});

// Activating Fiend's Hand Mirror turns it face-up, so it is no new target for a Spell that needs a Set card.
test("Fiend's Hand Mirror is only offered when the Spell has another target once it is face-up", async () => {
  const at = (team, name, location, position, sequence = 0) => ({ team, code: id(name), location, sequence, position });
  // The Spell aimed at Messenger of Peace, what else is Set beside the Mirror, and whether the Mirror can answer.
  for (const [spell, others, usable] of [["De-Spell", [], false], ["De-Spell", ["Trap Hole"], true], ["Mystical Space Typhoon", [], true]]) {
    const setup = [at(0, spell, Loc.HAND, Pos.FACEDOWN_DEFENSE), at(1, "Messenger of Peace", Loc.SZONE, Pos.FACEUP_ATTACK, 2),
      at(1, "Fiend's Hand Mirror", Loc.SZONE, Pos.FACEDOWN_DEFENSE),
      ...others.map((name) => at(1, name, Loc.SZONE, Pos.FACEDOWN_DEFENSE, 1))];
    let played = false, offered = false;
    const [first, second] = bots(1);
    const ask = [(m, ctx) => {
      if (m.type === M.SELECT_CARD) return { type: 5, indicies: [m.selects.findIndex((c) => c.code === id("Messenger of Peace"))] };
      const i = m.type === M.SELECT_IDLECMD && !played ? m.activates.findIndex((c) => c.code === id(spell)) : -1;
      if (i < 0) return first(m, ctx);
      played = true;
      return { type: 1, action: Idle.SELECT_ACTIVATE, index: i };
    }, (m, ctx) => {
      const i = m.type === M.SELECT_CHAIN ? m.selects.findIndex((c) => c.code === id("Fiend's Hand Mirror")) : -1;
      if (i < 0) return second(m, ctx);
      offered = true;
      return { type: 8, index: i };
    }];
    const r = await (await createDuel({ data, decks: [forty("Mystical Elf"), forty("Mystical Elf")], setup, seed: 1, ask, limits: { turns: 1, stepsPerTurn: 500 } })).run();
    assert.deepEqual(r.problems, [], spell);
    assert.ok(played, `${spell} was never used`);
    assert.equal(offered, usable, `${spell}, ${others}`);
  }
});

test("every card that counts turns is listed with its count", () => {
  // Spell Gear and Planet Pollutant Virus only ever report 0.
  const silent = ["Spell Gear", "Planet Pollutant Virus"];
  const counting = Object.entries(data.scripts).filter(([, s]) => s.includes("SetTurnCounter")).map(([file]) => Number(file.replace(/\D/g, "")))
    .filter((code) => data.cards[code] && !silent.includes(data.cards[code].name));
  assert.deepEqual(counting.filter((code) => !(code in TURN_COUNTS)).map((code) => data.cards[code].name), []);
});

// Player 0 activates the card in their hand, and both then only end their turns. `seen` gets the view at each of theirs.
async function counting(name, turns, mine = []) {
  const seen = new Map();
  let activated = false;
  const setup = [{ team: 0, code: id(name), location: Loc.HAND, sequence: 0, position: Pos.FACEDOWN_DEFENSE }, ...mine];
  const ask = async (m, ctx) => {
    if (m.type === M.SELECT_IDLECMD) {
      seen.set(ctx.view.turn, ctx.view);
      const i = activated ? -1 : m.activates.findIndex((c) => c.code === id(name));
      if (i >= 0) { activated = true; return { type: 1, action: Idle.SELECT_ACTIVATE, index: i }; }
      return { type: 1, action: Idle.TO_EP, index: null };
    }
    if (m.type === M.SELECT_CHAIN) return { type: 8, index: m.forced ? 0 : null };
    return bots(1)[m.player](m, ctx);
  };
  const r = await (await createDuel({ data, decks: [forty("Mystical Elf"), forty("Mystical Elf")], setup, ask: [ask, ask], seed: 1, limits: { turns, stepsPerTurn: 500 } })).run();
  assert.deepEqual(r.problems, []);
  return seen;
}

test("Swords of Revealing Light shows the opponent's turns it has lasted, until it goes", async () => {
  const seen = await counting("Swords of Revealing Light", 8);
  const swords = (turn) => { const v = seen.get(turn), side = v.turnPlayer === 0 ? v.me : v.opp; return side.spells.find((c) => c?.code === id("Swords of Revealing Light"))?.turns; };
  assert.deepEqual([2, 3, 4, 5, 6].map(swords), [0, 1, 1, 2, 2].map((count) => ({ count, total: 3 })));
  assert.equal(swords(7), undefined);
});

test("an effect that goes on after its card has left the field still counts", async () => {
  const seen = await counting("Final Countdown", 6);
  const countdown = (turn) => { const v = seen.get(turn), side = v.turnPlayer === 0 ? v.me : v.opp; return side.grave.find((c) => c.code === id("Final Countdown"))?.turns; };
  assert.deepEqual([2, 3, 6].map(countdown), [1, 2, 5].map((count) => ({ count, total: 20 })));
});
