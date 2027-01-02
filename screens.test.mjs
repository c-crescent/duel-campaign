// Plays whole duels on the built page by clicking what a player could click. Needs Chrome, or CHROME_PATH.
import { test as nodeTest, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { build } from "esbuild";
import { loadRecord, replayDuel } from "./engine.js";
import { activeDeck, newSave, listBreaks, listOf, packGroups } from "./campaign.js";

const data = JSON.parse(readFileSync("data.json", "utf8"));
const local = process.env.CHROME_PATH ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : null);
let browser;
before(async () => { browser = await chromium.launch(local ? { executablePath: local } : { channel: "chrome" }); });
after(() => browser?.close());

// Several run at a time, each in a browser context of its own. CI also splits them over machines: SHARD=2/3 runs every
// third test, starting with the second.
const [part, parts] = (process.env.SHARD ?? "1/1").split("/").map(Number);
if (!(part >= 1 && part <= parts)) throw new Error(`SHARD must look like 1/3, not ${process.env.SHARD}`);
let declared = 0;
const mine = []; // run at the end of this file
const test = (...args) => { if (declared++ % parts === part - 1) mine.push(args); };

// Runs in the page: one click, chosen by a seeded generator.
function click(seed) {
  let s = seed;
  const roll = (n) => { s = (Math.imul(s, 48271) >>> 0) % 2147483647; return s % n; };
  if (document.querySelector("main.result")) return true;
  document.querySelector(".banner:not([hidden])")?.click(); // don't sit through the phase announcements
  const buttons = [...document.querySelectorAll(".near button, .ask .act, .prompt .act")];
  const confirm = buttons.find((b) => /^(Confirm|Tribute)$/.test(b.textContent));
  const useful = [...buttons.filter((b) => !/^(Back|Close pile|Cancel|End this duel)$/.test(b.textContent)), ...document.querySelectorAll(".phases button:not([disabled])")];
  const cards = [...document.querySelectorAll("button.card.can:not(.picked)")];
  const choosing = buttons.some((b) => b.ariaLabel === "Cancel");
  if (confirm) confirm.click();
  else if (!choosing && cards.length && (roll(10) < 7 || !useful.length)) cards[roll(cards.length)].click();
  else if (choosing) { const acts = [...document.querySelectorAll(".near button:not(.cancel)")]; acts[roll(acts.length)].click(); }
  else if (useful.length) useful[roll(useful.length)].click();
  return false;
}

// `choose` picks "Go first" whenever the player wins the coin toss, so that a test gets on to its duel.
async function open(options, file = "out/index.html", hurry = true, choose = true) {
  const page = await (await browser.newContext(options)).newPage(), errors = [];
  await page.route(/^https?:/, (r) => r.abort()); // card pictures may be blocked; the game must work without them
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  if (hurry) await page.addInitScript(() => { const wait = window.setTimeout; window.setTimeout = (f, ms, ...a) => wait(f, Math.min(ms ?? 0, 5), ...a); }); // skip the pauses
  await page.addInitScript(() => { const animate = Element.prototype.animate; window.animated = 0; Element.prototype.animate = function (...a) { if (this.closest(".stage")) window.animated++; return animate.apply(this, a); }; });
  if (choose) await page.addInitScript(() => new MutationObserver(() => document.querySelector(".opening-toss .act.main")?.click()).observe(document, { childList: true, subtree: true }));
  // A log line or a life point change with a hole in it is a fault, wherever it happens.
  await page.addInitScript(() => new MutationObserver((changes) => { for (const c of changes) for (const n of c.addedNodes)
    if (n.matches?.(".log li, .lp em, .hit") && /undefined|NaN/.test(n.textContent)) setTimeout(() => { throw new Error(`the duel screen says "${n.textContent}"`); }); }).observe(document, { childList: true, subtree: true }));
  await page.goto(pathToFileURL(file).href);
  return { page, errors };
}
// On a phone an open panel covers the menu, so it is closed to get to another part of the campaign.
const SECTIONS = ["Duel", "Deck Construction", "Shop", "Collection"];
async function section(page, name) {
  if (await page.locator(".menu").count() && !await page.locator(".menu").isVisible()) await page.getByRole("button", { name: "Close panel" }).click();
  await page.locator(".menu").getByRole("button", { name, exact: true }).click();
}
async function press(page, ...names) {
  for (const name of names) {
    if (SECTIONS.includes(name) && await page.locator(".menu").count()) await section(page, name);
    else await page.getByRole("button", { name, exact: true }).click();
  }
}
const freeDuel = (page) => press(page, "Free Duel", "Starter Decks");
// The menus fit the window: whatever scrolls is a list, and nothing is wider than its box.
const overflowing = (page) => page.evaluate(() => [...document.querySelectorAll("html, .shell, .ribbon, .menu, .panel, .panel-body, .list")]
  .filter((e) => e.scrollWidth > e.clientWidth + 1 || (!e.classList.contains("list") && e.scrollHeight > e.clientHeight + 1)).map((e) => e.className));
// Picks from one of our dropdowns.
const choose = async (page, id, name) => { await page.locator(id).click(); await page.locator(`${id}-list`).getByRole("option", { name, exact: true }).click(); };
const record = async (page, press) => { const [file] = await Promise.all([page.waitForEvent("download"), press()]); return loadRecord(readFileSync(await file.path(), "utf8")); };

for (const [name, deck, rival, options] of [["computer", "Joey", "Pegasus", { viewport: { width: 1280, height: 800 } }], ["phone", "Pegasus", "Joey", { reducedMotion: "reduce", viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`a whole duel on a ${name}, and its record replays to the same result`, { timeout: 90000 }, async () => {
    const { page, errors } = await open(options);
    await freeDuel(page);
    assert.deepEqual(await overflowing(page), [], "the deck choice");
    await page.getByRole("button", { name: `Choose ${deck}`, exact: true }).click();
    await choose(page, "#rival", rival);
    await page.getByRole("button", { name: "Start the duel" }).click();
    let over = false;
    for (let i = 1; !over && i < 4000; i++) { over = await page.evaluate(click, i * 7919); await page.waitForTimeout(5); }
    assert.equal(await page.evaluate(() => window.animated > 0), !options.reducedMotion, "cards move, unless the player asked for less motion");
    if (!over) assert.fail(`the duel didn't finish: ${await page.evaluate(() => document.querySelector(".status")?.textContent ?? "no duel on screen")}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, "the page scrolls sideways");
    const title = await page.locator("h1").innerText(), text = await page.locator(".result p").innerText();
    assert.match(title, /You win|You lose|draw/i);
    const saved = await record(page, () => page.getByRole("button", { name: "Save duel record" }).click());
    assert.deepEqual(saved.decks.map((d) => d.extra.length).sort(), [0, 2], "Joey's deck has two Fusion Monsters, and Pegasus' none");
    const r = await replayDuel({ data, record: saved });
    assert.deepEqual(r.problems, []);
    assert.ok(text.includes(`${r.turns}`), `the screen says "${text}", the replay ended on turn ${r.turns}`);
    assert.deepEqual(errors, []);
  });

// Drags with a mouse or a finger. `shoot` runs while the card is held over its target.
async function dragger(page, touch) {
  const cdp = touch && await page.context().newCDPSession(page);
  const finger = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const middle = async (l) => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  return async (from, to, held) => {
    await from.scrollIntoViewIfNeeded();
    const [x, y] = await middle(from), [p, q] = typeof to.boundingBox === "function" ? await middle(to) : to;
    if (touch) { await finger("touchStart", x, y); for (let i = 1; i <= 8; i++) await finger("touchMove", x + (p - x) * i / 8, y + (q - y) * i / 8); }
    else { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(p, q, { steps: 4 }); }
    await held?.();
    if (touch) await finger("touchEnd"); else await page.mouse.up();
  };
}

for (const [name, touch, options] of [["a mouse", false, { viewport: { width: 1280, height: 800 } }], ["a finger", true, { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`cards can be dragged with ${name} to Summon, Set and attack`, { timeout: 120000 }, async () => {
    const { page, errors } = await open(options), drag = await dragger(page, touch), done = new Set();
    await freeDuel(page);
    await page.getByRole("button", { name: "Choose Yugi Evolution", exact: true }).click(); // the strongest deck against the weakest, to get to attack
    await choose(page, "#rival", "Pegasus");
    await page.getByRole("button", { name: "Start the duel" }).click();
    const first = (kind, where = ".hand") => page.locator(`${where} .card.drags:has(.face${kind})`).first();
    const monsters = ":not(.spell):not(.trap)", menu = page.locator(".drop-menu:not(.near)"), zone = (location, i) => page.locator(`[data-zone="${me}-${location}-${i}"]`);
    let me;
    for (let i = 1; done.size < 6 && i < 3000; i++) {
      if (await page.locator("main.result").count()) await page.getByRole("button", { name: "Duel again" }).click();
      await page.waitForTimeout(5);
      if (await page.locator(".phase:enabled").count() === 0) { await page.evaluate(click, i * 7919); continue; }
      me = await page.locator(".seat.you .lp").getAttribute("data-lp");
      assert.equal(await page.locator("main.duel").evaluate((el) => getComputedStyle(el).userSelect), "none");
      const monster = first(monsters), spell = first(":is(.spell, .trap)"), empty = async (location) => { for (const n of [0, 4, 1, 3, 2]) if (!await zone(location, n).locator(".card").count()) return n; return -1; };
      const phase = await page.locator(".phase[aria-current]").innerText();
      if (phase === "Main 1" && await monster.count() && await empty(4) >= 0) {
        const n = await empty(4), before = await page.locator(".hand .card").count();
        if (!done.has("summon")) {
          await drag(monster, [5, 5]); // a drop outside the board changes nothing
          assert.equal(await menu.count(), 0);
          await page.waitForFunction(() => !document.querySelector(".ghost"));
          await drag(monster, zone(4, n), async () => { assert.equal(await page.locator(".zone.drop.over").count(), 1); assert.ok(await page.locator(".ghost .sign .icon").count()); });
          await menu.getByRole("button", { name: "Cancel" }).click();
          assert.equal(await page.locator(".hand .card").count(), before, "Cancel leaves the card in the hand");
        }
        await drag(monster, zone(4, n));
        const choices = await menu.locator("button").allInnerTexts();
        assert.ok(choices.length > 1 && await menu.locator(".icon, .stance").count() === choices.length && choices.every((t) => /Summon|Set|Activate|^$/.test(t)), choices.join());
        const tribute = choices[0].startsWith("Tribute");
        await menu.locator("button").first().click();
        if (tribute) continue; // the Tribute is asked for next
        await zone(4, n).locator(".card").waitFor();
        done.add("summon"); continue;
      }
      if (!done.has("set") && /Main/.test(phase) && await spell.count() && await empty(8) >= 0) {
        const name = await spell.locator(".name").textContent(), field = Object.values(data.cards).find((c) => c.name === name).type & 0x80000;
        const n = await empty(8), lands = field ? 5 : n; // a Field Spell finds its own zone
        await drag(spell, zone(8, n));
        const choices = await menu.locator("button").allInnerTexts();
        assert.ok(choices.every((t) => /^(Activate|Set|$)/.test(t)), choices.join());
        const set = menu.getByRole("button", { name: "Set", exact: true });
        if (!await set.count()) { await menu.getByRole("button", { name: "Cancel" }).click(); await page.evaluate(click, i * 7919); continue; }
        await set.click();
        await zone(8, lands).locator(".face.set").waitFor();
        done.add("set"); continue;
      }
      if (!done.has("beside") && phase === "Main 1" && await page.locator(".hand .card.can").count()) { // choosing instead of dragging
        const card = page.locator(".hand .card.can").first(), near = page.locator(".near");
        if (await near.getByRole("button", { name: "Cancel" }).count()) await near.getByRole("button", { name: "Cancel" }).click(); // a card chosen just as the turn began: another click would let go of it
        await card.click();
        await near.locator("button").first().waitFor();
        const [c, n] = [await card.boundingBox(), await near.boundingBox()], middle = c.x + c.width / 2;
        // At the edge of the screen or next to the phases the choices shift sideways, but they always reach over the card.
        assert.ok(n.y + n.height <= c.y + 8 && c.y - n.y - n.height < 24 && n.x < middle && middle < n.x + n.width, `the choices are beside the card: ${JSON.stringify({ c, n })}`);
        await near.getByRole("button", { name: "Cancel" }).click();
        assert.equal(await near.locator("button").count(), 0);
        done.add("beside"); continue;
      }
      const attacker = first(monsters, ".board");
      if (phase === "Battle" && await attacker.count()) {
        const open = !await page.locator(`[data-zone^="${1 - me}-4-"] .card`).count(), life = page.locator(".seat.rival .lp");
        const turns = page.locator(".story .log li", { hasText: " attacks " }), before = await turns.count();
        await drag(attacker, open ? life : page.locator(`[data-zone^="${1 - me}-4-"] .card`).first());
        // An effect, such as Ring of Magnetism, can protect the target. The game then asks for another one. The attack can also end the duel.
        const after = await (await page.waitForFunction((n) => document.querySelector("main.result") ? "over" : /can't be attacked/.test(document.querySelector(".status").textContent) ? "barred"
          : [...document.querySelectorAll(".story .log li")].filter((l) => l.textContent.includes(" attacks ")).length > n && "attacked", before)).jsonValue();
        if (after !== "attacked") continue;
        if (open) assert.match((await turns.allTextContents()).at(-1), /attacks CPU directly/);
        done.add(open ? "direct" : "target"); continue;
      }
      const next = page.locator(".phase:enabled").first();
      done.add("phase"); await next.click();
    }
    assert.deepEqual([...done].sort(), ["beside", "direct", "phase", "set", "summon", "target"]);
    assert.deepEqual(errors, []);
  });

test("an attacking card keeps its own size and face, whatever it goes for", { timeout: 60000 }, async () => {
  const code = (await build({ entryPoints: ["motion.js"], bundle: true, format: "iife", globalName: "motion", write: false, external: ["fs", "path", "url", "module", "crypto"] })).outputFiles[0].text;
  const page = await (await browser.newContext()).newPage();
  await page.setContent(`<div id="attacker" style="width:60px"><div class="face" style="width:60px;height:87px"></div></div>
    <div id="target" style="width:60px"><div class="back" style="width:60px;height:87px"></div></div><div id="hand" style="width:700px;height:87px"></div>`);
  await page.addScriptTag({ content: code });
  const actors = await page.evaluate(() => ["attack", "clash"].flatMap((cue) => ["target", "hand"].map((id) => {
    const stage = motion.createStage({ settings: {} }), to = document.getElementById(id);
    document.body.append(stage.layer);
    stage.play(cue, { el: document.getElementById("attacker"), to: id === "hand" ? motion.middleOf(to) : motion.placeOf(to) });
    const actor = stage.layer.querySelector(".actor");
    return [actor.style.getPropertyValue("--w"), [...actor.children].map((c) => c.className).join()];
  })));
  assert.deepEqual(actors, Array(4).fill(["60px", "face"]));
});

for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone, with less motion", { viewport: { width: 390, height: 750 }, reducedMotion: "reduce", hasTouch: true, isMobile: true }]])
  test(`a coin toss opens a duel on a ${name}: heads chooses, tails goes second`, { timeout: 60000 }, async () => {
    const { page, errors } = await open(options, undefined, false, false), screen = page.locator(".opening-toss");
    const start = async (random) => {
      await freeDuel(page);
      await page.evaluate((r) => { window.random ??= Math.random; Math.random = () => r; }, random);
      await page.getByRole("button", { name: "Start the duel" }).click();
      await page.evaluate(() => { Math.random = window.random; });
    };
    const leave = async () => { await page.locator("#menu").click(); await press(page, "Give up"); await page.locator("dialog[open]").last().getByRole("button", { name: "Give up" }).click(); await page.getByRole("button", { name: "Start the duel" }).waitFor(); await page.goto(page.url()); };
    await start(0.2);
    await screen.getByText("Heads. You choose who goes first.").waitFor();
    assert.equal(await screen.locator(".toss-token strong").innerText(), "HEADS");
    assert.equal(await page.locator("main.duel").count(), 0, "the duel waits for the choice");
    await press(page, "Go second");
    await page.locator(".story .log li", { hasText: "Turn 1: CPU's turn" }).waitFor({ state: "attached" });
    await leave();
    await start(0.2);
    await press(page, "Go first");
    await page.locator(".story .log li", { hasText: "Turn 1: your turn" }).waitFor({ state: "attached" });
    await leave();
    await start(0.8);
    await screen.getByText("Tails. The CPU goes first.").waitFor();
    assert.equal(await screen.locator(".buttons button").count(), 0);
    await page.locator(".story .log li", { hasText: "Turn 1: CPU's turn" }).waitFor({ state: "attached" });
    await leave();
    await start(0.2);
    await press(page, "Back");
    await page.getByRole("button", { name: "Start the duel" }).waitFor();
    assert.deepEqual(errors, []);
  });

test("tossed coins and dice land showing their results", { timeout: 60000 }, async () => {
  const code = (await build({ entryPoints: ["toss.js"], bundle: true, format: "iife", globalName: "toss", write: false, external: ["fs", "path", "url", "module", "crypto"] })).outputFiles[0].text;
  const page = await (await browser.newContext()).newPage();
  await page.setContent(`<style>${readFileSync("style.css", "utf8").replace(/@font-face[^}]*}/g, "")}</style><div class="stage"></div>`);
  await page.addScriptTag({ content: code });
  // The face turned to the viewer is the one whose normal points out of the screen most.
  const shown = await page.evaluate(async () => {
    const stage = document.querySelector(".stage"), front = (body) => {
      const turn = new DOMMatrix(getComputedStyle(body).transform);
      return [...body.children].map((side) => { const own = getComputedStyle(side).transform; return [turn.multiply(new DOMMatrix(own === "none" ? undefined : own)).m33, side.className]; })
        .sort((a, b) => b[0] - a[0])[0][1];
    };
    const out = [];
    for (const [kind, results] of [["die", [1, 2, 3, 4, 5, 6]], ["coin", [true, false]]]) {
      const { row } = toss.tossed(kind, results);
      stage.append(row);
      await Promise.all(row.getAnimations({ subtree: true }).map((a) => a.finished));
      out.push([...row.querySelectorAll(".toss-die, .toss-coin")].map(front), [...row.querySelectorAll("strong")].map((s) => s.textContent));
    }
    return out;
  });
  assert.deepEqual(shown, [["toss-face n1", "toss-face n2", "toss-face n3", "toss-face n4", "toss-face n5", "toss-face n6"], ["1", "2", "3", "4", "5", "6"], ["toss-face heads", "toss-face tails"], ["Heads", "Tails"]]);
});

for (const [era, boss, rival] of [["Duel Monsters", "Yugi (Duelist Kingdom)", "Yugi (Pharaoh)"], ["GX", "Jaden (Freshman)", "Jaden (Neo-Spacian)"], ["5D's", "Yusei (Fortune Cup)", "Yusei (Grand Prix)"]].map(([, ...names], i) => [i, ...names]))
  test(`a whole duel with the decks of ${boss} and ${rival}, and its record replays to the same result`, { timeout: 90000 }, async () => {
    const { page, errors } = await open(era === 1 ? { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } });
    await press(page, "Free Duel", "Boss Decks");
    assert.equal(await page.locator(".panel section.choice").count(), data.opponents.filter((o) => o.bestOf)
      .reduce((n, o) => n + (JSON.stringify(o.match.deck) === JSON.stringify(o.deck) ? 1 : 2), 0));
    assert.deepEqual(await overflowing(page), [], "the boss deck choice");
    await press(page, `Choose ${boss}`);
    await choose(page, "#rival", rival);
    await press(page, "Start the duel");
    let over = false;
    for (let i = 1; !over && i < 6000; i++) { over = await page.evaluate(click, i * 7919 + era); await page.waitForTimeout(5); }
    if (!over) assert.fail(`the duel didn't finish: ${await page.evaluate(() => document.querySelector(".status")?.textContent ?? "no duel on screen")}`);
    const saved = await record(page, () => page.getByRole("button", { name: "Save duel record" }).click());
    assert.equal(saved.rules, era ? "MODE_MR1" : "MODE_GOAT");
    const r = await replayDuel({ data, record: saved });
    assert.deepEqual(r.problems, []);
    assert.ok((await page.locator(".result p").innerText()).includes(`${r.turns}`));
    assert.deepEqual(errors, []);
  });

test("the top button of each menu is in the same place", { timeout: 60000 }, async () => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 667, height: 375 }, { width: 844, height: 390 }]) {
    const { page, errors } = await open({ viewport });
    // A button measured before our font is in is as wide as the stand-in font makes it.
    await page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
    const top = async () => { const { x, y, height } = await page.locator(".menu .item").first().boundingBox(); return [x, y, height].map(Math.round); };
    const main = await top();
    // The title sits at the same spot too, in the strip across the top, and so does Back.
    const titleEnd = async () => { const { x, y, height } = await page.locator(".ribbon h1").boundingBox(); return [Math.round(x), Math.round(y + height)]; };
    const title = await titleEnd();
    const strip = await page.locator(".ribbon").boundingBox();
    assert.ok(strip.y === 0 && strip.height <= 88 && title[1] <= strip.height, `the title is in the top strip: ${JSON.stringify({ strip, title })}`);
    const leave = async () => { const { x, y, width, height } = await page.getByRole("button", { name: "Back", exact: true }).boundingBox(); assert.ok(y + height <= strip.height, "Back is in the top strip"); return [x, y, width, height].map(Math.round); };
    await press(page, "Free Duel");
    assert.deepEqual(await top(), main, `Free Duel at ${viewport.width}`);
    assert.deepEqual(await titleEnd(), title, `Free Duel's title at ${viewport.width}`);
    const back = await leave();
    await press(page, "Back", "Campaign");
    assert.deepEqual(await leave(), back, `Campaign's Back at ${viewport.width}`);
    await page.getByRole("button", { name: "Close panel" }).click();
    assert.deepEqual(await top(), main, `Campaign at ${viewport.width}`);
    assert.deepEqual(await titleEnd(), title, `Campaign's title at ${viewport.width}`);
    assert.deepEqual(await overflowing(page), []);
    assert.deepEqual(errors, []);
  }
});

for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`several packs are bought at once on a ${name}, and each card shows once with its badges`, { timeout: 60000 }, async () => {
    const { page, errors } = await open(options);
    await press(page, "Campaign", "Choose Yugi", "Shop");
    await page.getByRole("button", { name: "Buy", exact: true }).first().click();
    const count = page.getByLabel("How many packs?"), pay = page.locator("dialog .act.main");
    assert.equal(await count.inputValue(), "1");
    for (const wrong of ["5", "0", "1.5", ""]) { await count.fill(wrong); assert.equal(await pay.isDisabled(), true, `"${wrong}" packs`); }
    await count.fill("3");
    assert.equal(await pay.innerText(), "Buy for 300 DP");
    await count.press("Enter");
    // The packs are random: a fourth copy of a card comes back as DP, and the shop says how much.
    const back = (await page.locator(".converted").allInnerTexts()).join().match(/turned into (\d+) DP/)?.[1] ?? 0;
    assert.equal(await page.locator("#dp").innerText(), `${100 + Number(back)} DP`);
    assert.equal(await page.locator("dialog").count(), 0);
    const cards = page.locator(".pulls .cards li"), n = await cards.count();
    const copies = await page.locator(".pulls .copies").allInnerTexts();
    assert.equal(copies.reduce((sum, c) => sum + +c - 1, n), 27, "three packs of nine cards");
    assert.equal(await page.locator(".pulls .rarity").count(), n);
    assert.ok(await page.locator(".pulls .sparkle").count() > 0);
    assert.equal(await page.locator(".pulls .note").count(), 0);
    assert.equal(await page.locator("#again").isDisabled(), false);
    assert.deepEqual(await overflowing(page), []);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/pulls-${name}.png` });
    assert.deepEqual(errors, []);
  });

test("an old save has its extra copies turned into DP once, and so do new cards", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true });
  const save = newSave(data, data.starters[0]), [id] = activeDeck(save).main;
  save.owned[id] = 6; // three more than are kept
  await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), save);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("ygo-campaign-save")));
  await press(page, "Campaign");
  assert.match(await page.locator("dialog .converted").innerText(), /3 extra copies were turned into [\d,]+ DP: .* ×3/);
  const after = await saved();
  assert.equal(after.owned[id], 3);
  assert.ok(after.dp > save.dp);
  assert.deepEqual(after.decks, save.decks);
  await press(page, "OK");
  await page.reload();
  await press(page, "Campaign");
  assert.equal(await page.locator("dialog").count(), 0, "it happens once");
  // With three of every card in the pack's set, everything a pack brings is turned into DP.
  await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), { ...after, dp: 100, owned: { ...after.owned, ...Object.fromEntries(data.sets[data.packs[0].set].map((c) => [c.id, 3])) } });
  await page.reload();
  await press(page, "Campaign", "Shop");
  await page.getByRole("button", { name: "Buy", exact: true }).first().click();
  await page.locator("dialog .act.main").click();
  assert.match(await page.locator(".pulls .converted").innerText(), /9 extra copies were turned into/);
  assert.ok(Object.values((await saved()).owned).every((n) => n <= 3));
  assert.deepEqual(await overflowing(page), []);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/converted.png` });
  assert.deepEqual(errors, []);
});

test("once everyone is beaten, prestige starts over and shows the level", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true });
  const save = newSave(data, data.starters[0]);
  save.wins = Object.fromEntries(data.opponents.map((o) => [o.id, 1]));
  await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), save);
  await press(page, "Campaign");
  await section(page, "Duel");
  await press(page, "Prestige");
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/prestige-ask.png` });
  await page.locator("dialog").getByRole("button", { name: "Prestige", exact: true }).click();
  assert.equal(await page.locator(".purse .prestige").innerText(), "★1");
  assert.ok(await page.locator(".purse .prestige").isVisible(), "the level shows on a phone too");
  assert.match(await page.locator(".prestige-panel").innerText(), /Prestige 1\. Duels pay 10% more DP/);
  assert.equal(await page.locator(".opponent.locked").count() > 0, true);
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("ygo-campaign-save")));
  assert.deepEqual([after.prestige, after.wins, after.owned], [1, {}, save.owned]);
  assert.deepEqual(await overflowing(page), []);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/prestige.png` });
  assert.deepEqual(errors, []);
});

test("a dropdown works by keyboard, and Escape closes only the list", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await freeDuel(page);
  await page.locator("#rival").focus();
  await page.keyboard.press("Enter");
  await page.locator("#rival-list [aria-selected=true]:focus").waitFor(); // the list has opened on the current choice
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  assert.equal(await page.locator("#rival").innerText(), "Joey"); // the one after Kaiba
  await page.keyboard.press("Enter");
  await page.locator("#rival-list [aria-selected=true]:focus").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".choices:popover-open").count(), 0);
  assert.equal(await page.locator(".panel").count(), 1);
  assert.deepEqual(errors, []);
});

test("the deck choice lists every card, and never leaves both sides with a deck by accident", async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await freeDuel(page);
  await page.locator("section.choice", { hasText: "Joey" }).getByRole("button", { name: "See the cards in Joey" }).click();
  assert.equal(await page.locator("dialog ul.cards li").count(), 50);
  const dragon = page.locator("dialog").getByRole("button", { name: "Thousand Dragon", exact: true }), details = page.locator(".card-panel");
  await dragon.hover();
  assert.match(await page.locator(".peek").innerText(), /Thousand Dragon[\s\S]*ATK 2400/i);
  await dragon.click();
  assert.match(await details.innerText(), /Time Wizard/);
  assert.equal(await page.locator(".peek").isVisible(), false);
  await page.keyboard.press("Escape"); // puts the card away, and leaves the list open
  assert.equal(await details.isVisible(), false);
  assert.equal(await page.locator("dialog").count(), 1);
  await page.locator("dialog").getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "Choose Kaiba", exact: true }).click(); // the computer had Kaiba, so it takes Yugi
  assert.equal(await page.locator("#rival").innerText(), "Yugi");
  assert.equal(await page.locator("#deck-1").getAttribute("aria-pressed"), "true");
  assert.deepEqual(errors, []);
});

for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`a question that holds up a duel is over the board on a ${name}, and can be put away`, { timeout: 90000 }, async () => {
    const { page, errors } = await open(options);
    await freeDuel(page);
    await page.getByRole("button", { name: "Start the duel" }).click();
    const box = page.locator(".ask .box");
    const respond = box.getByRole("button", { name: "Respond", exact: true });
    for (let i = 1; !await respond.count(); i++) {
      assert.ok(i < 4000, "no question came up");
      if (await page.locator("main.result").count()) await page.getByRole("button", { name: "Duel again" }).click();
      else await page.evaluate(`[...document.querySelectorAll(".ask .act")].some((b) => b.textContent === "Respond") || (${click})(${i * 7919})`); // nothing more once it's up
      await page.waitForTimeout(5);
    }
    const [q, board] = await Promise.all([box.boundingBox(), page.locator(".board").boundingBox()]);
    const off = (side, size) => Math.abs(q[side] + q[size] / 2 - board[side] - board[size] / 2);
    assert.ok(off("x", "width") < 2 && off("y", "height") < 2, `in the middle of the board: ${JSON.stringify({ q, board })}`);
    const asked = await box.locator("p").innerText(), answers = await box.locator(".act").allInnerTexts();
    await press(page, "Look at the board");
    assert.equal(await box.count(), 0);
    assert.equal(await page.locator(".prompt p").innerText(), asked, "the question is still there to read");
    // However long the question is, the line it moves to takes no room, so the board stays as it was.
    await page.locator(".prompt p").evaluate((p) => { p.textContent = p.textContent.repeat(3); });
    assert.deepEqual(await page.locator(".board").boundingBox(), board);
    await page.locator(".prompt p").evaluate((p, text) => { p.textContent = text; }, asked);
    // Nothing is written or pressed under the hand, but for the turn control on a phone.
    const below = () => page.evaluate(() => { const foot = document.querySelector(".hand").getBoundingClientRect().bottom;
      return [...document.querySelectorAll(".table p, .table button, .prompt, .ask .box")].filter((e) => !e.matches(".unseen") && !(innerWidth < 600 && e.closest(".phases")) && e.getBoundingClientRect().top >= foot).map((e) => e.textContent); });
    assert.deepEqual(await below(), []);
    await press(page, "Show the question");
    assert.deepEqual(await box.locator(".act").allInnerTexts(), answers);
    // Just the two answers: the cards that can respond are lit on the table, and chosen there.
    assert.equal(answers.length, 2);
    assert.deepEqual(await box.locator(".act").evaluateAll((all) => all.map((b) => b.dataset.hotkey)), ["1", "2"]);
    assert.equal(await box.locator(".card").count(), 0);
    const lit = page.locator(".duel .card.answers");
    assert.ok(await lit.count(), "nothing is highlighted");
    await page.keyboard.press("1"); // Respond
    assert.equal(await box.count(), 0);
    const ready = page.locator(".near").getByRole("button", { name: /^Activate/ });
    assert.equal(await ready.count(), 0, "a card is chosen first, even when only one can respond");
    assert.equal(await lit.first().getAttribute("data-hotkey"), "1");
    await page.keyboard.press("1"); // the card
    await page.locator(".near").getByRole("button", { name: /^Activate/ }).first().waitFor();
    await press(page, "Back");
    assert.equal(await box.count(), 1, "the choice can still be taken back");
    await respond.click();
    for (let i = 0; i < 2 && !await box.count(); i++) await page.keyboard.press("Escape"); // lets go of the chosen card first
    assert.equal(await box.count(), 1, "Escape goes back to the question too");
    if (!options.hasTouch) { // the right button: back to the question, then "Don't respond"
      const log = () => page.locator(".story .log li").count(), before = await log();
      await respond.click();
      await page.locator(".phases p").click({ button: "right" }); // lets go of the chosen card, if there is one
      if (!await box.count()) await page.locator(".phases p").click({ button: "right" });
      assert.equal(await box.count(), 1, "back to the question");
      await page.waitForTimeout(600);
      await page.locator(".phases p").click({ button: "right" });
      await page.waitForFunction((n) => !document.querySelector(".ask .box") || document.querySelectorAll(".story .log li").length > n, before);
    }
    assert.deepEqual(errors, []);
  });

test("a letter moves to a phase that can be chosen", { timeout: 90000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await freeDuel(page);
  await page.getByRole("button", { name: "Start the duel" }).click();
  await page.locator('.phase[data-hotkey="E"]').waitFor();
  // Every phase that can be moved to has its letter, and no other.
  const keys = await page.locator(".phases .phase").evaluateAll((all) => all.map((b) => [b.disabled, b.dataset.hotkey ?? null]));
  assert.ok(keys.every(([disabled, key]) => disabled === !key), JSON.stringify(keys));
  const turn = await page.locator(".phases p").innerText();
  await page.keyboard.press("e");
  await page.waitForFunction((t) => document.querySelector(".phases p").innerText !== t, turn);
  assert.deepEqual(errors, []);
});

test("without \"Confirm chosen cards\", choosing the card that responds is enough", { timeout: 90000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await freeDuel(page);
  await press(page, "Back", "Settings");
  await page.locator("#set-confirmTargets").uncheck();
  await press(page, "Close panel");
  await freeDuel(page);
  await page.getByRole("button", { name: "Start the duel" }).click();
  const respond = page.locator(".ask .box").getByRole("button", { name: "Respond", exact: true });
  for (let i = 1; !await respond.count(); i++) {
    assert.ok(i < 4000, "no question came up");
    if (await page.locator("main.result").count()) await page.getByRole("button", { name: "Duel again" }).click();
    else await page.evaluate(`[...document.querySelectorAll(".ask .act")].some((b) => b.textContent === "Respond") || (${click})(${i * 7919})`);
    await page.waitForTimeout(5);
  }
  const lit = page.locator(".duel .card.answers"), activations = () => page.locator(".story .log li", { hasText: /^You activate/ }).count();
  const before = await activations();
  await respond.click();
  assert.equal(await activations(), before, "Respond alone activates nothing");
  await lit.first().click();
  await page.waitForFunction((n) => [...document.querySelectorAll(".story .log li")].filter((l) => l.textContent.startsWith("You activate")).length > n, before);
  assert.deepEqual(errors, []);
});

test("a question at the end of a phase names the phase, not the last card used", { timeout: 90000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await press(page, "Settings");
  await page.locator("#set-askAlways").check();
  await press(page, "Close panel");
  await freeDuel(page);
  await page.getByRole("button", { name: "Start the duel" }).click();
  const named = /^(End of (your|.+'s) (Main|Battle) Phase|(Your|.+'s) (Standby|End) Phase)\. Do you want to respond\?$/;
  const question = page.locator(".ask .box p");
  for (let i = 1; !(await question.count() && named.test(await question.innerText())); i++) {
    assert.ok(i < 4000, "no question came up at the end of a phase");
    if (await page.locator("main.result").count()) await page.getByRole("button", { name: "Duel again" }).click();
    // Set whatever can be Set, so a face-down card is soon waiting to be asked about. Anything else is clicked as usual.
    else await page.evaluate(`(() => { const press = (s, t) => { const b = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.textContent === t); b?.click(); return b; };
      return press(".near button", "Set") || press(".ask .act", "Don't respond") || (${click})(${i * 7919}); })()`);
    await page.waitForTimeout(5);
  }
  assert.deepEqual(errors, []);
});

test("the notice of what the computer does stays off the board", { timeout: 60000 }, async () => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 844, height: 390 }, { width: 390, height: 750 }]) {
    const { page, errors } = await open({ viewport });
    await freeDuel(page);
    await page.getByRole("button", { name: "Start the duel" }).click();
    await page.locator(".hand .face").first().waitFor();
    const turned = await page.evaluate(() => [".rival-hand .back", ".pile.theirs .back", ".hand .face"].map((s) => getComputedStyle(document.querySelector(s)).rotate));
    assert.deepEqual(turned, ["180deg", "180deg", "none"], "the computer's cards face it");
    // Shown and measured in one go: the computer's own moves put the notice away again.
    const [notice, board, held] = await page.locator(".callout").evaluate((el) => { el.textContent = "CPU activates The Inexperienced Spy"; el.hidden = false;
      return [el, document.querySelector(".board"), document.querySelector(".rival-hand")].map((e) => { const { y, height } = e.getBoundingClientRect(); return { y, height }; }); });
    // In a short window the computer's hand is only a strip, so the notice may cover all of it.
    assert.ok(notice.y + notice.height <= board.y && notice.y >= (viewport.width > 599 && viewport.height > 500 ? held.y + held.height / 2 : held.y) && notice.height < 50, JSON.stringify({ notice, board, held }));
    assert.deepEqual(errors, []);
  }
});

test("a record can be saved during a duel, and giving up returns to the deck choice", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await freeDuel(page);
  await page.getByRole("button", { name: "Start the duel" }).click();
  await page.locator(".near button, .ask .act, .prompt .act, .phases button:enabled").first().waitFor();
  // The phase buttons fill their column on both turns.
  const widths = await page.locator(".phases").evaluate((nav) => [false, true].map((rival) => { nav.classList.toggle("rival", rival);
    return [nav.clientWidth, ...[...nav.querySelectorAll("button")].map((b) => b.offsetWidth)]; }));
  assert.deepEqual(widths.flat(), Array(14).fill(widths[0][0]));
  await page.locator("#menu").click();
  const saved = await record(page, () => page.getByRole("button", { name: "Save duel record" }).click());
  assert.equal(saved.decks.length, 2);
  await page.getByRole("button", { name: "Give up" }).click();
  await page.getByRole("dialog", { name: "Give up this duel?" }).getByRole("button", { name: "Give up" }).click();
  await page.getByRole("button", { name: "Start the duel" }).waitFor();
  assert.deepEqual(errors, []);
});

test("the page survives an engine that never returns", { timeout: 60000 }, async () => {
  // Plant an endless loop in the engine's own scripts, at the start of turn 3.
  const loop = "local e=Effect.GlobalEffect() e:SetType(EFFECT_TYPE_FIELD+EFFECT_TYPE_CONTINUOUS) e:SetCode(EVENT_PREDRAW) "
    + "e:SetOperation(function() if Duel.GetTurnCount()==3 then while true do end end end) Duel.RegisterEffect(e,0)\\n";
  const html = readFileSync("out/index.html", "utf8"), planted = html.replace('"utility.lua":"', (s) => s + loop);
  assert.notEqual(planted, html);
  const file = join(mkdtempSync(join(tmpdir(), "duel-")), "frozen.html"); // not in out/, which gets published
  writeFileSync(file, planted);
  const { page, errors } = await open({ viewport: { width: 844, height: 390 } }, file);
  await freeDuel(page);
  const freeze = async () => {
    await page.getByRole("button", { name: /Start the duel|Duel again/ }).click();
    const end = page.getByRole("button", { name: "End this duel" });
    for (let i = 1; !(await end.isVisible()); i++) { assert.ok(i < 4000, "the page never offered to end the duel"); await page.evaluate(click, i * 7919); await page.waitForTimeout(5); }
    return end;
  };
  await (await freeze()).click();
  assert.match(await page.locator(".result p").innerText(), /stopped responding/);
  const saved = await record(page, () => page.getByRole("button", { name: "Save duel record" }).click());
  assert.equal((await replayDuel({ data, record: saved })).turns, 3, "the record should lead right up to the freeze");
  // The menu works during a freeze too, and a new duel can start afterwards.
  await freeze();
  await page.locator("#menu").click();
  await page.getByRole("button", { name: "Give up" }).click();
  await page.getByRole("dialog", { name: "Give up this duel?" }).getByRole("button", { name: "Give up" }).click();
  await page.getByRole("button", { name: "Start the duel" }).waitFor();
  assert.deepEqual(errors, []);
});

for (const viewport of [{ width: 390, height: 750 }, { width: 360, height: 548 }])
  test(`the duel's menu at ${viewport.width} shows its settings and buttons without scrolling`, { timeout: 60000 }, async () => {
    const { page, errors } = await open({ viewport, hasTouch: true, isMobile: true });
    await freeDuel(page);
    await page.getByRole("button", { name: "Start the duel" }).click();
    await page.locator("#menu").click();
    for (const control of [page.getByRole("switch", { name: "Confirm chosen cards" }), page.getByRole("button", { name: "Back to the duel" })])
      assert.ok(await control.evaluate((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }));
    assert.deepEqual(errors, []);
  });

test("sound effects play in the menus, a duel and its result, and the setting stops them", { timeout: 60000 }, async () => {
  const silence = Buffer.from("524946462600000057415645666d7420100000000100010040 1f0000803e00000200100064617461020000000000".replaceAll(" ", ""), "hex");
  for (const on of [true, false]) {
    const { page, errors } = await open({ viewport: { width: 1280, height: 800 } }), asked = [];
    await page.route(/EDOPRO-Soundpack/, (r) => { asked.push(r.request().url().split("/").at(-1)); return r.fulfill({ body: silence, contentType: "audio/wav", headers: { "access-control-allow-origin": "*" } }); });
    await page.evaluate(() => { const start = AudioBufferSourceNode.prototype.start; window.sounds = 0; AudioBufferSourceNode.prototype.start = function (...a) { window.sounds++; return start.apply(this, a); };
      const note = OscillatorNode.prototype.start; window.notes = 0; OscillatorNode.prototype.start = function (...a) { window.notes++; return note.apply(this, a); }; });
    if (!on) { // the press that reaches the switch is still heard, so count from here
      await press(page, "Settings"); await page.locator("#set-sound").uncheck();
      asked.length = 0; await page.evaluate(() => { window.sounds = 0; });
    }
    await freeDuel(page);
    await page.getByRole("button", { name: "Start the duel" }).click();
    let over = false;
    for (let i = 1; !over && i < 4000; i++) { over = await page.evaluate(click, i * 7919); await page.waitForTimeout(5); }
    const [played, notes] = await page.evaluate(() => [window.sounds, window.notes]);
    if (on) {
      for (const name of ["menu.wav", "button.wav", "summon.wav"]) assert.ok(asked.includes(name), name);
      assert.ok(played > 5 && notes > 0, `${played} sounds, ${notes} notes`);
    } else assert.deepEqual([asked, played, notes], [[], 0, 0]);
    assert.deepEqual(errors, []);
  }
});

for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`portraits show by the life points on a ${name}, and the player can use an image of their own`, { timeout: 60000 }, async () => {
    const { page, errors } = await open(options), file = page.locator("#portrait-file"), mine = page.locator(".seat.you .lp .portrait");
    const image = { name: "me.svg", mimeType: "image/svg+xml", buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="600"><rect width="300" height="600" fill="#f00"/></svg>') };
    const startDuel = async () => { await freeDuel(page); await page.getByRole("button", { name: "Start the duel" }).click(); await mine.waitFor(); };
    await press(page, "Settings");
    await file.setInputFiles({ name: "notes.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
    await page.getByText("That file can't be opened as an image").waitFor();
    await file.setInputFiles(image);
    await page.getByRole("button", { name: "Change image" }).waitFor();
    assert.deepEqual(await overflowing(page), [], "the settings");
    await page.reload();
    await startDuel();
    assert.deepEqual(await mine.locator("img").evaluate(async (e) => { await e.decode(); return [e.naturalWidth, e.naturalHeight]; }), [256, 256], "kept, and cut square");
    for (const side of ["you", "rival"]) {
      // Measured in one go: the life points are drawn anew with each move, which can come between two questions.
      const [lp, face] = await page.evaluate((side) => [".lp", ".lp .portrait"].map((s) => document.querySelector(`.seat.${side} ${s}`).getBoundingClientRect().toJSON()), side);
      assert.ok(face.width >= 36 && face.height >= 36 && face.x >= lp.x && face.y >= lp.y && face.x + face.width <= lp.x + lp.width && face.y + face.height <= lp.y + lp.height, JSON.stringify({ side, lp, face }));
    }
    page.once("dialog", (d) => d.accept()); // leaving a duel warns
    await page.reload();
    await press(page, "Settings", "Remove");
    await page.getByRole("button", { name: "Upload image" }).waitFor();
    await press(page, "Close panel");
    await startDuel();
    assert.equal(await mine.locator("img.person").count(), 0);
    assert.deepEqual(errors, []);
  });

for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`infinite DP on a ${name} needs the password, is kept, and can be turned off`, { timeout: 60000 }, async () => {
    const { page, errors } = await open(options), dp = page.locator("#dp"), toggle = page.locator("#infinite-dp"), word = page.getByLabel("Password");
    await press(page, "Settings");
    assert.equal(await toggle.isDisabled(), true, "there is no campaign yet");
    await press(page, "Close panel", "Campaign", "Choose Yugi", "Back", "Settings", "Infinite DP");
    await word.fill("wrong"); await word.press("Enter");
    assert.match(await page.locator("dialog [role=alert]").innerText(), /password is wrong/);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/debug-dialog-${name}.png` });
    await word.fill("dz2077"); await word.press("Enter");
    assert.equal(await toggle.innerText(), "Turn off infinite DP");
    assert.deepEqual(await overflowing(page), [], "the settings");
    if (process.env.SHOTS) { await toggle.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${process.env.SHOTS}/debug-${name}.png` }); }
    await page.reload();
    await press(page, "Campaign", "Shop");
    assert.equal(await dp.innerText(), "∞ DP");
    await page.getByRole("button", { name: "Buy", exact: true }).first().click();
    await page.getByLabel("How many packs?").fill("20");
    await page.locator("dialog .act.main").click();
    assert.ok(await page.locator(".pulls .cards li").count() > 0);
    assert.equal(await dp.innerText(), "∞ DP");
    await page.evaluate(() => document.querySelectorAll("dialog").forEach((d) => d.close())); // extra copies
    if (!await page.locator(".menu").isVisible()) await press(page, "Close panel");
    await press(page, "Back", "Settings", "Turn off infinite DP", "Close panel", "Campaign");
    assert.match(await dp.innerText(), /^[\d,]+ DP$/);
    assert.deepEqual(errors, []);
  });

test("the volume and the button sounds have settings of their own, which are kept", { timeout: 60000 }, async () => {
  const silence = Buffer.from("524946462600000057415645666d7420100000000100010040 1f0000803e00000200100064617461020000000000".replaceAll(" ", ""), "hex");
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await page.route(/EDOPRO-Soundpack/, (r) => r.fulfill({ body: silence, contentType: "audio/wav", headers: { "access-control-allow-origin": "*" } }));
  // Each sound is noted with how loud everything plays at that moment: the gain that leads to the speakers.
  await page.addInitScript(() => { const connect = AudioNode.prototype.connect, start = AudioBufferSourceNode.prototype.start; let out; window.heard = [];
    AudioNode.prototype.connect = function (to, ...a) { if (to === this.context.destination) out = this; return connect.call(this, to, ...a); };
    AudioBufferSourceNode.prototype.start = function (...a) { window.heard.push(Math.round(out.gain.value * 100) / 100); return start.apply(this, a); }; });
  await page.reload({ waitUntil: "networkidle" }); // the sounds of the menus have arrived
  const heard = async (act) => { await page.evaluate(() => { window.heard = []; }); await act(); return page.evaluate(() => window.heard); };
  const volume = page.getByRole("slider", { name: "Volume" }), buttons = page.getByRole("switch", { name: "Button sounds" });
  assert.deepEqual(await heard(() => press(page, "Settings")), [1]);
  assert.deepEqual(await heard(() => volume.fill("50")), [0.25], "the new volume is heard");
  assert.deepEqual(await heard(() => buttons.uncheck()), []);
  assert.deepEqual(await heard(() => press(page, "Close panel", "Settings")), [], "presses are silent");
  assert.deepEqual(await heard(() => volume.fill("40")), [0.16], "other sounds are not");
  assert.deepEqual(await heard(() => volume.fill("0")), []);
  await volume.fill("40");
  await page.reload();
  await press(page, "Settings");
  assert.deepEqual([await volume.inputValue(), await buttons.isChecked()], ["40", false]);
  await page.locator("#set-sound").uncheck();
  assert.deepEqual([await volume.isDisabled(), await buttons.isDisabled()], [true, true]);
  await page.locator("#set-sound").check();
  assert.deepEqual([await volume.isDisabled(), await buttons.isDisabled()], [false, false]);
  assert.deepEqual(errors, []);
});

// Some places that show the page, such as an app's file preview, don't allow workers, or don't allow WebAssembly at all.
for (const [name, allowed, starts] of [["no workers", "'wasm-unsafe-eval'", true], ["no WebAssembly", "", false]])
  test(`a viewer that allows ${name}: the page ${starts ? "plays without" : "says what to do"}`, { timeout: 60000 }, async () => {
    const file = join(mkdtempSync(join(tmpdir(), "duel-")), "viewer.html");
    writeFileSync(file, readFileSync("out/index.html", "utf8").replace("<head>", `<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; script-src 'unsafe-inline' ${allowed}">`));
    const { page } = await open({ viewport: { width: 1280, height: 800 } }, file);
    await freeDuel(page);
    await page.getByRole("button", { name: "Start the duel" }).click();
    if (!starts) return assert.match(await page.locator(".result p").innerText(), /blocks the duel engine.*open it in a browser/);
    let over = false;
    for (let i = 1; !over && i < 4000; i++) { over = await page.evaluate(click, i * 7919); await page.waitForTimeout(5); }
    assert.match(await page.locator("h1").innerText(), /You win|You lose|draw/i);
    const saved = await record(page, () => page.getByRole("button", { name: "Save duel record" }).click());
    assert.ok((await page.locator(".result p").innerText()).includes(`${(await replayDuel({ data, record: saved })).turns}`));
  });

for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`the campaign on a ${name}: duel, earn DP, open a pack, change the deck, and keep it all`, { timeout: 120000 }, async () => {
    const { page, errors } = await open(options);
    const tab = (label) => section(page, label);
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("ygo-campaign-save")));
    await press(page, "Campaign", "Choose Yugi");
    const first = data.opponents.filter((o) => o.era === 1).length; // later eras are still closed
    assert.equal(await page.locator("[data-opponent]").count(), first);
    assert.equal(await page.locator("[data-opponent].locked").count(), first - 3); // the first three are open
    assert.deepEqual(await overflowing(page), [], "the opponents");
    // Each era has a tab, which stays put above its list.
    await page.getByRole("tab", { name: "GX" }).click();
    assert.match(await page.locator(".panel").innerText(), /Beat .+ to duel these \d+ opponents\./);
    const later = data.opponents.filter((o) => o.era === 2);
    assert.equal(await page.locator("[data-opponent].locked").count(), later.length); // shown, though none will duel yet
    assert.equal(await page.locator("[data-opponent] h3").first().textContent(), later[0].name);
    assert.equal(await page.locator("[data-opponent] .act").count(), 0);
    await page.getByRole("tab", { name: "Duel Monsters" }).click();
    const tabAt = async () => (await page.getByRole("tab", { name: "Duel Monsters" }).boundingBox()).y, place = await tabAt();
    await page.locator("[data-opponent]").last().scrollIntoViewIfNeeded();
    assert.equal(await tabAt(), place);

    await page.getByRole("button", { name: `Duel ${data.opponents[0].name}` }).click();
    let over = false;
    const ended = () => page.locator("main.camp.over").count();
    for (let i = 1; !over && i < 6000; i++) { over = await ended() > 0; if (!over) { await page.evaluate(click, i * 7919); await page.waitForTimeout(5); } }
    assert.ok(over, "the duel didn't finish");
    const after = await saved(), won = after.wins.pim === 1;
    assert.equal(after.dp, 400 + (won ? data.opponents.find((o) => o.id === "pim").first : 100));
    await page.getByRole("button", { name: "Continue" }).click();

    await tab("Shop");
    const before = after.dp;
    // The glass beside a pack lists its cards, locked or not, and dims the ones the player lacks.
    for (const set of [data.packs[0].set, data.packs.filter((p) => p.era === 1).at(-1).set]) {
      await page.getByRole("button", { name: `See the cards in ${set}` }).click();
      const ids = new Set(data.sets[set].map((c) => c.id)), lacked = [...ids].filter((id) => !after.owned[id]).length;
      assert.equal(await page.locator("dialog ul.cards li").count(), ids.size);
      assert.equal(await page.locator("dialog ul.cards li.missing").count(), lacked);
      await page.locator("dialog ul.cards button").first().click();
      assert.ok(await page.locator("dialog .card-panel h3").innerText());
      assert.deepEqual(await overflowing(page), [], "a pack's cards");
      // On a phone the card lies over the list's own Close button once it has slid in.
      await page.getByRole("button", { name: "Close card" }).click();
      await page.locator("dialog").getByRole("button", { name: "Close", exact: true }).click();
    }
    await page.getByRole("button", { name: "Buy", exact: true }).first().click();
    await page.locator("dialog .act.main").click(); // one pack, unless the player types another number
    assert.equal(await page.locator(".pulls ul.cards li").count(), 9);
    await page.locator(".pulls ul.cards button").first().click();
    assert.ok(await page.locator(".pulls .read-card h3").innerText());
    assert.equal((await saved()).dp, before - 100);
    assert.deepEqual(await overflowing(page), [], "the shop");

    await tab("Collection");
    assert.equal(await page.locator("ul.cards li").count(), data.sets["Legend of Blue Eyes White Dragon"].length);
    await page.locator("ul.cards li.missing button").first().click();
    assert.ok((await page.locator("ul.cards li.missing button").first().getAttribute("aria-label")).startsWith(await page.locator(".read-card h3").innerText()));
    assert.deepEqual(await overflowing(page), [], "the collection");
    // Each set says how much of it is owned, and a search result opens its set at that card.
    assert.match(await page.locator("#set .tally").innerText(), /^\d+\/126$/);
    await page.locator("#search").fill("dark magican");
    const result = page.locator(".results button", { hasText: "Retro Pack" }).first();
    assert.match(await result.innerText(), /Dark Magician\s+Retro Pack · Ultra Rare/);
    assert.deepEqual(await overflowing(page), [], "the search results");
    await result.click();
    assert.match(await page.locator("#set").innerText(), /Retro Pack/);
    assert.equal(await page.locator(".read-card h3").innerText(), "Dark Magician");
    assert.equal(await page.locator("ul.cards .card.found").count(), 1);
    await page.locator("#search").fill("dark");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".results").isVisible(), false);
    assert.equal(await page.locator(".panel").count(), 1, "Escape puts the results away, not the panel");

    // Copy counts sit on the cards as badges, with no line under them.
    assert.equal(await page.locator("ul.cards li .note").count(), 0);
    assert.ok(await page.locator("ul.cards li .copies").count() > 0);

    await tab("Deck Construction");
    assert.equal(await page.locator("[data-deck]").count(), 1);
    assert.deepEqual(await overflowing(page), [], "the list of decks");
    await page.getByRole("button", { name: "Edit Yugi" }).click();
    const deck = (await saved()).decks[0].main.length;
    await page.locator("#in-deck button").first().click();
    // On a phone the chosen card is a strip, and the lists keep room for two rows of cards until Read opens it.
    if (name === "phone") {
      const text = page.locator(".builder .read-card .text"), tall = async (s) => (await page.locator(s).boundingBox()).height;
      assert.equal(await text.isVisible(), false);
      for (const list of ["#in-deck", "#spare"]) assert.ok(await tall(list) > 150, `${list} is ${await tall(list)}px tall`);
      await page.getByRole("button", { name: "Read", exact: true }).click();
      assert.equal(await text.isVisible(), true);
      await page.getByText("Ban list", { exact: true }).click();
      assert.equal(await text.isVisible(), false, "a press elsewhere puts the card away");
    }
    await page.getByRole("button", { name: "Take out" }).click();
    assert.equal((await saved()).decks[0].main.length, deck - 1);
    // The total of the tab on screen, then its counts by super type, which add up to it.
    const typed = async () => (await page.locator("#deck-types b").allInnerTexts()).map(Number);
    const addsUp = async (total, types) => {
      const [first, ...rest] = await typed();
      assert.deepEqual([first, rest.length, rest.reduce((a, b) => a + b)], [total, types, total]);
    };
    await addsUp(deck - 1, 3);
    await page.getByRole("button", { name: "Add to deck" }).click();
    assert.equal((await saved()).decks[0].main.length, deck);
    // To the Side Deck and back, then the storage's search and filters.
    await page.getByRole("button", { name: "Take out" }).click();
    await page.getByRole("button", { name: "Add to side" }).click();
    assert.equal((await saved()).decks[0].side.length, 1);
    await page.getByRole("tab", { name: "Side 1" }).click();
    assert.equal(await page.locator("#in-deck li").count(), 1);
    await addsUp(1, 5);
    await page.getByRole("button", { name: "Take out" }).click();
    await page.getByRole("button", { name: "Add to deck" }).click();
    assert.equal((await saved()).decks[0].main.length, deck);
    await page.getByRole("tab", { name: `Main ${deck}` }).click();
    await page.getByRole("button", { name: "Take out" }).click();
    const stored = await page.locator("#spare li").count();
    assert.ok(stored > 0);
    // A card with every copy in the deck stays in storage, in grey, with a count of 0.
    const usedUp = page.locator("#spare li.used-up").first();
    assert.equal(await usedUp.locator(".copies").innerText(), "0");
    assert.match(await usedUp.locator(".face").evaluate((f) => getComputedStyle(f).filter), /grayscale/);
    const filters = page.getByRole("button", { name: "Filters", exact: true });
    if (await filters.isVisible()) await filters.click();
    await choose(page, "#filter-type", "Spells");
    assert.equal(await page.locator("select").count(), 0, "no dropdowns of the browser's own");
    const inStorage = await page.locator("#spare li").count();
    await page.getByRole("button", { name: "Reset filters" }).click();
    assert.ok(inStorage < stored);
    assert.equal(await page.locator("#spare li").count(), stored);
    assert.deepEqual(await overflowing(page), [], "the filters");
    await page.getByRole("searchbox").fill("zzz");
    assert.equal(await page.locator("#spare li").count(), 0);
    assert.deepEqual(await overflowing(page), [], "the deck editor");
    assert.equal(await page.locator(".menu").count(), 0, "deck construction takes the whole window");
    const [inDeckBox, storageBox] = await Promise.all(["#in-deck", "#spare"].map((s) => page.locator(s).boundingBox()));
    assert.ok(inDeckBox.width * inDeckBox.height > storageBox.width * storageBox.height, `the deck gets more room than the storage: ${JSON.stringify({ inDeckBox, storageBox })}`);
    // Side by side, no column's worth of room is left empty to the right of the deck's cards.
    const spareRoom = await page.locator("#in-deck").evaluate((l) => {
      const cards = [...l.children].map((c) => c.getBoundingClientRect()), box = l.getBoundingClientRect();
      return box.left + l.clientWidth - Math.max(...cards.map((c) => c.right));
    });
    assert.ok(spareRoom >= 0 && spareRoom < 12, `${spareRoom}px beside the deck`);

    const keep = await saved();
    await page.reload();
    await press(page, "Campaign");
    assert.equal(await page.locator("#dp").innerText(), `${keep.dp.toLocaleString("en")} DP`);
    // The panel closes on Escape, the settings hold the save, and Back leads to the main menu.
    await tab("Shop");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".panel").count(), 0);
    await press(page, "Back", "Settings");
    assert.equal(await page.getByRole("button", { name: "Download", exact: true }).isEnabled(), true);
    assert.deepEqual(await overflowing(page), [], "the settings");
    assert.deepEqual(errors, []);
  });

for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`several decks on a ${name}: add, copy, rename, delete, give ban lists and pick one to duel with`, { timeout: 90000 }, async () => {
    const { page, errors } = await open(options);
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("ygo-campaign-save")));
    const names = async () => (await saved()).decks.map((d) => d.name);
    await press(page, "Campaign", "Choose Yugi");
    // A save from before there were several decks opens with its deck.
    await page.evaluate(() => {
      const { decks, active, ...old } = JSON.parse(localStorage.getItem("ygo-campaign-save"));
      localStorage.setItem("ygo-campaign-save", JSON.stringify({ ...old, deck: { main: decks[0].main, extra: decks[0].extra } }));
    });
    await page.reload();
    await press(page, "Campaign", "Deck Construction");
    assert.match(await page.locator('[data-deck="Deck 1"]').innerText(), /40 Main|50 Main/);

    await page.getByRole("button", { name: "Copy Deck 1" }).click();
    await page.getByRole("button", { name: "Rename Deck 1 2" }).click();
    await page.locator("#deck-name").fill("Deck 1");
    await page.locator("dialog").getByRole("button", { name: "Rename" }).click();
    assert.match(await page.locator("dialog [role=alert]").innerText(), /Another deck has that name/);
    await page.locator("#deck-name").fill("Second");
    await page.locator("#deck-name").press("Enter");
    // Clicking a deck's name renames it too, in the list and in the editor.
    const renameTo = async (name) => { await page.locator("#deck-name").fill(name); await page.locator("#deck-name").press("Enter"); };
    await page.locator('[data-deck="Second"] h2').getByRole("button").click();
    await renameTo("Named");
    assert.deepEqual(await names(), ["Deck 1", "Named"]);
    await page.getByRole("button", { name: "Edit Named" }).click();
    await page.locator(".panel h1").getByRole("button").click();
    await renameTo("Second");
    assert.match(await page.locator(".panel h1").innerText(), /^deck: second$/i);
    assert.deepEqual(await overflowing(page), [], "the editor's name");
    await page.getByRole("button", { name: "Close panel" }).click();
    await page.getByRole("button", { name: "New deck" }).click();
    assert.match(await page.locator(".ribbon ~ .panel h1").innerText(), /new deck/i);
    await page.getByRole("button", { name: "Close panel" }).click();
    assert.deepEqual(await names(), ["Deck 1", "Second", "New deck"]);
    assert.match(await page.locator('[data-deck="New deck"]').innerText(), /Add 40 more cards/);
    assert.deepEqual(await overflowing(page), [], "the list of decks");

    const list = await page.locator("#list-1").getAttribute("aria-label");
    assert.equal(list.startsWith("Ban list for Second: Next opponent's"), true, list);
    await page.locator("#list-1").click();
    await page.locator("#list-1-list [role=option]").nth(1).click();
    assert.equal((await saved()).decks[1].list, "1-1");
    await page.getByRole("button", { name: "Use to duel: Second" }).click();
    assert.equal((await saved()).active, 1);

    await section(page, "Duel");
    await choose(page, "#duel-deck", "New deck");
    assert.match(await page.getByRole("alert").innerText(), /can't duel yet/);
    assert.equal(await page.getByRole("button", { name: `Duel ${data.opponents[0].name}` }).isDisabled(), true);
    await choose(page, "#duel-deck", "Second");
    assert.equal(await page.getByRole("button", { name: `Duel ${data.opponents[0].name}` }).isEnabled(), true);
    assert.deepEqual(await overflowing(page), [], "the opponents with several decks");

    await section(page, "Deck Construction");
    await page.getByRole("button", { name: "Delete Second" }).click();
    await page.locator("dialog").getByRole("button", { name: "Delete" }).click();
    assert.deepEqual(await names(), ["Deck 1", "New deck"]);
    assert.equal((await saved()).active, 0);
    assert.deepEqual(errors, []);
  });

for (const [name, touch, options] of [["a mouse", false, { viewport: { width: 1280, height: 800 } }], ["a finger", true, { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`cards can be dragged with ${name} between the parts of a deck and the storage`, { timeout: 60000 }, async () => {
    const { page, errors } = await open({ ...options, reducedMotion: "reduce" }, undefined, false), drag = await dragger(page, touch);
    await press(page, "Campaign", "Choose Yugi");
    await section(page, "Deck Construction");
    await page.getByRole("button", { name: "Edit Yugi" }).click();
    const sizes = () => page.evaluate(() => { const { main, side, extra } = JSON.parse(localStorage.getItem("ygo-campaign-save")).decks[0]; return [main.length, side.length, extra.length]; });
    const [main, , extra] = await sizes(), at = (css) => page.locator(css), first = (list) => at(`${list} button.card`).first();
    // A finger goes up to a tab only after resting on the card, or the list would scroll instead.
    const carry = async (from, to, held) => {
      if (!touch) return drag(from, to, held);
      const cdp = await page.context().newCDPSession(page), finger = (type, b) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: b ? [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] : [] });
      await finger("touchStart", await from.boundingBox());
      await at(".carried").waitFor({ state: "attached" });
      await finger("touchMove", await to.boundingBox());
      await held?.();
      await finger("touchEnd");
      await cdp.detach();
    };
    const tall = async () => (await at("#tab-side").boundingBox()).height, height = await tall();
    await carry(first("#in-deck"), at("#tab-side"), async () => {
      assert.equal(await at("#tab-side.drop.aimed").count(), 1, "the tab under the card lights up");
      assert.equal(await tall(), height, "and stays where it is");
      assert.equal(await at("#tab-extra.drop").count(), 0, "a card only goes where it can");
    });
    assert.deepEqual(await sizes(), [main - 1, 1, extra], "Main to Side");
    assert.equal(await at(".carried, .drop, .lifted").count(), 0);
    await at("#tab-side").click();
    await carry(first("#in-deck"), at("#tab-main"));
    assert.deepEqual(await sizes(), [main, 0, extra], "Side to Main");
    await at("#tab-main").click();
    await carry(first("#in-deck"), at("#spare"));
    assert.deepEqual(await sizes(), [main - 1, 0, extra], "out of the deck");
    await carry(first("#spare"), at("#tab-side")); // on a phone the storage is under the deck, so a finger rests first
    assert.deepEqual(await sizes(), [main - 1, 1, extra], "storage to the Side Deck");
    await at("#tab-side").click();
    await carry(first("#in-deck"), at("#spare"));
    await at("#tab-main").click();
    await carry(first("#spare"), at("#in-deck"));
    assert.deepEqual(await sizes(), [main, 0, extra], "storage onto the deck");
    // Escape puts a carried card back, and leaves the editor open. A drag to nowhere changes nothing.
    if (!touch) await drag(first("#in-deck"), at("#tab-side"), () => page.keyboard.press("Escape"));
    await carry(first("#in-deck"), at(".builder > :first-child")); // the card being read
    assert.deepEqual(await sizes(), [main, 0, extra]);
    if (!touch) { // taken by its corner, a card stays there under the pointer; let go just short of a tab, it still lands
      const c = await at("#in-deck button.card > :first-child").first().boundingBox(), t = await at("#tab-side").boundingBox();
      await page.mouse.move(c.x + 4, c.y + 4);
      await page.mouse.down();
      await page.mouse.move(t.x + t.width / 2, t.y - 20, { steps: 4 });
      const g = await at(".carried > *").boundingBox();
      assert.ok(Math.abs(g.x - (t.x + t.width / 2 - 4)) < 2 && Math.abs(g.y - (t.y - 24)) < 2, `the card jumped: ${JSON.stringify({ g, c, t })}`);
      await page.mouse.up();
      assert.deepEqual(await sizes(), [main - 1, 1, extra]);
      await at("#tab-side").click();
      await drag(first("#in-deck"), at("#tab-main"));
      await at("#tab-main").click();
      assert.deepEqual(await sizes(), [main, 0, extra]);
    }
    assert.equal(await at(".builder").count(), 1);
    // A swipe up a list scrolls it, and picks nothing up.
    if (touch) {
      const list = at("#in-deck"), b = await list.boundingBox();
      await drag(first("#in-deck"), [b.x + 30, b.y - 60]);
      assert.deepEqual(await sizes(), [main, 0, extra]);
    }
    assert.deepEqual(errors, []);
  });

test("a saved campaign this version can't read is kept, not written over", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await page.evaluate(() => localStorage.setItem("ygo-campaign-save", '{"version":99}'));
  await press(page, "Campaign");
  assert.match(await page.getByRole("alert").innerText(), /can't read your saved campaign/);
  await press(page, "Choose Yugi");
  assert.equal(await page.evaluate(() => localStorage.getItem("ygo-campaign-save-unreadable")), '{"version":99}');
  assert.deepEqual(errors, []);
});

test("the line for a choice never covers the buttons of an opponent's Spell or Trap", { timeout: 120000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  const save = newSave(data, data.starters[0]), typhoon = 5318639, deck = activeDeck(save);
  deck.main = [...Array(3).fill(typhoon), ...deck.main.filter((id) => id !== typhoon)].slice(0, 40); // Mystical Space Typhoon
  save.owned[typhoon] = 3;
  await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), save);
  await press(page, "Campaign", "Duel");
  await page.getByRole("button", { name: /^Duel / }).first().click();
  const theirs = page.locator('.zone.theirs[data-zone*="-8-"] .card.can'), confirm = page.locator(".near").getByRole("button", { name: "Confirm", exact: true });
  const close = page.getByRole("button", { name: "Close card details" });
  const clear = async (viewport) => {
    const [near, line] = [await page.locator(".near").boundingBox(), await page.locator(".prompt").boundingBox()], where = JSON.stringify({ viewport, near, line });
    assert.ok(near.y >= line.y + line.height || near.y + near.height <= line.y, `the line and the buttons overlap: ${where}`);
    // What a click in each corner of the button would meet.
    assert.ok(await confirm.evaluate((b) => { const { left, right, top, bottom } = b.getBoundingClientRect();
      return [left + 8, right - 8].every((x) => [top + 8, bottom - 8].every((y) => b.contains(document.elementFromPoint(x, y)))); }), `something covers Confirm: ${where}`);
  };
  for (let i = 1; !await theirs.count(); i++) {
    assert.ok(i < 6000, "no Spell or Trap of the opponent's could be chosen");
    if (await page.locator("main:is(.result, .over)").count()) await page.getByRole("button", { name: "Duel again" }).click();
    // The Typhoon is used only once the opponent has a Spell or Trap, and then as soon as it can be.
    else await page.evaluate(`(() => { const set = document.querySelector('.zone.theirs[data-zone*="-8-"] .card');
      if (set?.matches(".can")) return;
      const use = [...document.querySelectorAll(".near button")].find((b) => b.textContent === "Activate"), typhoon = document.querySelector('.card.can[aria-label^="Mystical Space Typhoon"]:not(.selected)');
      if (set && use && document.querySelector('.card.selected[aria-label^="Mystical Space Typhoon"]')) use.click();
      else if (set && typhoon && !document.querySelector(".near button")) typhoon.click();
      else (${click})(${i * 7919}); })()`);
    await page.waitForTimeout(5);
  }
  for (const viewport of [{ width: 1280, height: 800 }, { width: 1000, height: 560 }, { width: 844, height: 390 }, { width: 390, height: 750 }, { width: 360, height: 548 }]) {
    await page.setViewportSize(viewport);
    for (const card of await theirs.all()) {
      if (await close.isVisible()) await close.click(); // in a small window the last card's details lie over the others
      if (await card.getAttribute("aria-pressed") !== "true") await card.click();
      await confirm.waitFor();
      await clear(viewport);
      if (await close.isVisible()) { await close.click(); await clear(viewport); } // the buttons move back beside the card
    }
  }
  await confirm.click();
  await confirm.waitFor({ state: "detached" });
  assert.deepEqual(errors, []);
});

test("a phone on its side is asked to turn upright, and nothing else can be pressed", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const seen = () => page.evaluate(() => [getComputedStyle(document.querySelector("#app")).visibility, getComputedStyle(document.body, "::after").content]);
  assert.deepEqual(await seen(), ["hidden", '"Turn your phone upright to play."']);
  await page.setViewportSize({ width: 390, height: 750 });
  assert.deepEqual(await seen(), ["visible", "none"]);
  assert.deepEqual(errors, []);
});

test("on a phone the turn control is under the hand, and a tap opens a card's details clear of both", { timeout: 60000 }, async () => {
  for (const viewport of [{ width: 390, height: 750 }, { width: 430, height: 820 }, { width: 360, height: 548 }]) {
    const { page, errors } = await open({ viewport, hasTouch: true, isMobile: true });
    await freeDuel(page);
    await page.getByRole("button", { name: "Start the duel" }).click();
    await page.locator(".hand .card").nth(4).waitFor();
    // Measure once the deal is over: a frame in the middle of it can be a few pixels taller.
    await page.waitForFunction(() => !document.querySelector(".away, .stage .actor"));
    const rows = await page.evaluate(() => Object.fromEntries([".board", ".hand", ".phases"].map((s) => { const { top, bottom, left, right } = document.querySelector(s).getBoundingClientRect(); return [s, { top, bottom, left, right }]; })));
    assert.ok(rows[".board"].bottom <= rows[".hand"].top + 1 && rows[".hand"].bottom <= rows[".phases"].top + 1 && rows[".phases"].bottom <= viewport.height + 1, JSON.stringify({ viewport, rows }));
    assert.ok(rows[".board"].left >= 0 && rows[".board"].right <= viewport.width, JSON.stringify({ viewport, rows }));
    const panel = page.locator(".info");
    assert.equal(await panel.isVisible(), false);
    await page.locator(".hand .card").first().tap();
    assert.ok(await panel.locator("h2").innerText());
    const box = await panel.boundingBox();
    assert.ok(box.y <= 48 && box.y + box.height <= rows[".hand"].top, `the hand stays clear: ${JSON.stringify({ viewport, box, rows })}`);
    const close = panel.getByRole("button", { name: "Close card details" });
    // A card with choices has one way out, the cross beside them.
    const cross = page.locator(".near .cancel");
    if (await cross.count()) { assert.equal(await close.isVisible(), false, "two ways to close"); await cross.tap(); }
    else await close.tap();
    assert.equal(await panel.isVisible(), false);
    await page.locator(".hand .card").nth(1).tap();
    await page.touchscreen.tap(viewport.width - 5, rows[".board"].bottom - 5); // a tap anywhere else puts them away too
    assert.equal(await panel.isVisible(), false);
    assert.deepEqual(errors, []);
  }
});

test("a card named in the log can be read like one on the board", { timeout: 90000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await freeDuel(page);
  await page.getByRole("button", { name: "Start the duel" }).click();
  await page.locator(".hand .card").first().waitFor();
  const names = page.locator(".story .log .cardname");
  for (let seed = 1; !await names.count(); seed++) { assert.ok(seed < 2000, "no card was named"); await page.evaluate(click, seed); await page.waitForTimeout(10); }
  const name = names.first(), card = await name.textContent();
  await name.hover();
  assert.equal(await page.locator(".info h2").textContent(), card);
  // Under the Menu the card details are out of reach: resting on a name previews it, and choosing it opens it.
  await page.locator("#menu").click();
  await page.locator("dialog summary").click();
  const listed = page.locator("dialog .log .cardname").first(), panel = page.locator("dialog .card-panel");
  await listed.hover();
  assert.equal(await page.locator(".peek h3").textContent(), card);
  await listed.click();
  assert.equal(await panel.locator("h3").textContent(), card);
  await page.keyboard.press("Escape");
  assert.equal(await panel.isVisible(), false);
  assert.equal(await page.locator("dialog[open]").count(), 1);
  assert.deepEqual(errors, []);
});

test("Back closes what is open instead of leaving the game", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  const focused = () => page.evaluate(() => document.activeElement.dataset.panel ?? document.activeElement.dataset.item);
  await freeDuel(page);
  assert.equal(await focused(), "starters");
  await page.goBack();
  assert.equal(await page.locator(".panel").count(), 0);
  assert.equal(await focused(), "starters", "the keyboard is back on the button that opened the panel");
  await press(page, "Starter Decks");
  await page.getByRole("button", { name: "Start the duel" }).click();
  await page.locator(".hand .card").first().waitFor();
  await page.goBack();
  await page.getByRole("dialog", { name: "Menu" }).waitFor();
  assert.equal(await page.locator("main.duel").count(), 1);
  assert.deepEqual(errors, []);
});

test("on a phone the buttons that matter are on screen without scrolling", { timeout: 60000 }, async () => {
  for (const viewport of [{ width: 390, height: 750 }, { width: 360, height: 640 }]) {
    const { page, errors } = await open({ viewport, hasTouch: true, isMobile: true });
    // Whole, and not clipped by the list it is in.
    const shown = (l) => l.evaluate((e) => { const r = e.getBoundingClientRect(), box = (e.closest(".list, .read-card") ?? document.body).getBoundingClientRect(); return r.top >= box.top - 1 && r.bottom <= box.bottom + 1 && r.bottom <= innerHeight; });
    await press(page, "Campaign");
    assert.equal(await shown(page.getByRole("button", { name: "Choose Yugi", exact: true })), true, "Choose");
    await press(page, "Choose Yugi", "Shop");
    assert.equal(await shown(page.getByRole("button", { name: "Buy", exact: true }).first()), true, "a pack's Buy");
    await section(page, "Collection");
    await page.locator("ul.cards li.missing button").first().click();
    assert.equal(await shown(page.locator("#buy")), true, "a card's Buy");
    assert.deepEqual(errors, []);
  }
});

test("the shop groups an era's packs by category", { timeout: 60000 }, async () => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 750 }, { width: 740, height: 340 }]) {
    const { page, errors } = await open({ viewport });
    const save = newSave(data, data.starters[0]);
    for (const o of data.opponents) if (o.era < 3) save.wins[o.id] = 1;
    await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), save);
    await press(page, "Campaign", "Shop");
    for (const [era, name] of [[1, "Duel Monsters"], [2, "GX"], [3, "5D's"]]) {
      await page.getByRole("tab", { name }).click();
      const groups = packGroups(data, era);
      assert.deepEqual(await page.locator(".shelves section > h2").allTextContents(), [...groups.map(([label]) => label), "Special pack"]);
      assert.deepEqual(await page.locator(".shelves section").evaluateAll((all) => all.map((s) => s.querySelectorAll("li").length)), [...groups.map(([, packs]) => packs.length), 1]);
      assert.deepEqual(await overflowing(page), [], name);
    }
    assert.deepEqual(errors, []);
  }
});

test("a starter deck the player owns stays in the shop, marked Bought", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await press(page, "Campaign", "Choose Yugi", "Shop");
  await page.getByRole("tab", { name: "Starter decks" }).click();
  assert.equal(await page.locator(".offers li").count(), data.starters.length + data.laterStarters.length);
  const yugi = page.locator(".offers li").first();
  assert.equal(await yugi.getByRole("button", { name: "Bought" }).isDisabled(), true);
  assert.deepEqual(errors, []);
});

test("a campaign can start with a structure deck", { timeout: 60000 }, async () => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 740, height: 340 }]) {
    const { page, errors } = await open({ viewport });
    await press(page, "Campaign");
    await page.getByRole("tab", { name: "Structure decks" }).click();
    assert.equal(await page.locator(".offers .choose").count(), 5);
    assert.deepEqual(await overflowing(page), [], "the deck choice");
    await press(page, "Choose Zombie Madness", "Deck Construction");
    await page.getByText("Zombie Madness").first().waitFor();
    assert.deepEqual(errors, []);
  }
});

// A campaign with everyone before Jaden (Graduating) beaten, and a Side Deck.
function beforeGraduatingJaden() {
  const save = newSave(data, data.starters[0]), boss = data.opponents.find((o) => o.id === "headmaster");
  for (const o of data.opponents) if (o.tier < boss.tier) save.wins[o.id] = 1;
  // The starter's cards that Jaden (Graduating)'s ban list forbids come out, or there is no duel.
  const deck = activeDeck(save), banned = new Set(listBreaks(data, listOf(data, boss), deck).map((b) => b.id));
  deck.main = deck.main.filter((id) => !banned.has(id));
  const side = deck.main.slice(0, 2); // two of the deck's own cards, with spare copies to side in
  for (const card of side) save.owned[card]++;
  deck.side = side;
  return save;
}
for (const [name, options] of [["computer", { viewport: { width: 1280, height: 800 } }], ["phone", { viewport: { width: 390, height: 750 }, hasTouch: true, isMobile: true }]])
  test(`a boss match on a ${name}: games, side decking, who goes first, and one reward`, { timeout: 240000 }, async () => {
    const { page, errors } = await open(options);
    await page.evaluate((save) => localStorage.setItem("ygo-campaign-save", JSON.stringify(save)), beforeGraduatingJaden());
    await press(page, "Campaign", "Duel");
    await page.getByRole("button", { name: "Best of 3 against Jaden (Graduating)" }).click();
    let games = 0, sided = false;
    while (!await page.locator("main.over").count()) {
      let done = false;
      for (let i = 1; !done && i < 4000; i++) { done = await page.evaluate(click, i * 7919 + games) || await page.locator("main.camp").count() > 0; await page.waitForTimeout(5); }
      assert.ok(done, "a game of the match didn't finish");
      games++;
      if (await page.locator("main.over").count()) break;
      assert.ok(games < 5, "the match didn't finish");
      const go = page.locator(".between footer .act.main");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight), false, "the page scrolls");
      const box = await go.boundingBox();
      assert.ok(box.y + box.height <= options.viewport.height, "the next game's button is on screen");
      if (!sided) {
        // One card out: no game until another comes in.
        await page.locator('[data-list="siding-deck"] .card').first().click();
        await page.locator("#swap").click();
        assert.equal(await go.isDisabled(), true);
        assert.match(await page.locator('.between [role="status"]').innerText(), /put 1 card back into your Main Deck/);
        await page.locator('[data-list="siding-side"] .card').first().click();
        await page.locator("#swap").click();
        assert.equal(await go.isDisabled(), false);
        sided = true;
      }
      await go.click();
      await page.locator("main.duel").waitFor();
      assert.match(await page.locator(".duel h1").innerText(), new RegExp(`Game ${games + 1}`, "i"));
    }
    assert.ok(games >= 2, "a match takes two games at least");
    assert.match(await page.locator("h1").innerText(), /(win|lose) the match/i);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("ygo-campaign-save")));
    const before = beforeGraduatingJaden();
    assert.equal((saved.wins.headmaster ?? 0) + saved.losses, 1, "the match is recorded once, not each game");
    assert.deepEqual(saved.decks, before.decks, "siding lasts only for the match");
    assert.deepEqual(errors, []);
  });

test("the right button adds and takes out cards, and the browser's menu stays shut", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  const save = newSave(data, data.starters[0]);
  for (const id of new Set(activeDeck(save).main)) save.owned[id] = 3; // spare copies to add
  await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), save);
  // Whether the browser would open its own menu for the latest right click.
  const watch = () => page.evaluate(() => addEventListener("contextmenu", (e) => setTimeout(() => { window.shut = e.defaultPrevented; })));
  await watch();
  const right = async (where) => { await page.evaluate(() => { window.shut = undefined; }); await where.click({ button: "right" }); await page.waitForFunction(() => window.shut !== undefined); return page.evaluate(() => window.shut); };
  assert.equal(await right(page.locator(".ribbon")), true, "on the main menu");
  await press(page, "Campaign", "Deck Construction");
  await page.getByRole("button", { name: /^Edit / }).click();
  assert.equal(await right(page.locator("#find")), false, "a text field keeps it, for pasting");

  const count = (tab) => page.locator(`#tab-${tab}`).innerText().then((t) => +t.match(/\d+$/)[0]);
  const inDeck = await count("main"), cards = page.locator('[data-list="spare"] .card'), spare = cards.nth(Math.floor(await cards.count() / 2));
  const id = await spare.getAttribute("data-card"), name = data.cards[id].name;
  const scroll = () => page.locator('[data-list="spare"]').evaluate((l) => l.scrollTop);
  await spare.scrollIntoViewIfNeeded();
  const place = await scroll();
  assert.ok(place > 0, "the storage scrolls");
  assert.equal(await right(spare), true);
  assert.equal(await count("main"), inDeck + 1, `${name} goes into the deck`);
  assert.equal(await page.locator(".read-card h3").innerText(), name);
  assert.equal(await scroll(), place, "the storage keeps its place");
  await right(page.locator(`[data-list="deck-main"] [data-card="${id}"]`));
  assert.equal(await count("main"), inDeck, "and comes out again");
  for (const button of ["Add to deck", "Take out"]) {
    await page.getByRole("button", { name: button, exact: true }).click();
    assert.equal(await scroll(), place, `the storage keeps its place after ${button}`);
  }

  await page.locator("#tab-side").click();
  await right(page.locator(`[data-list="spare"] [data-card="${id}"]`));
  assert.equal(await count("side"), 1, "with the Side Deck open, it goes there");
  await right(page.locator(`[data-list="deck-side"] [data-card="${id}"]`));
  assert.equal(await count("side"), 0);

  // In a duel it backs out of a chosen card.
  await page.reload();
  await watch();
  await freeDuel(page);
  await page.getByRole("button", { name: "Start the duel" }).click();
  const card = page.locator(".hand .card.can").first();
  const ready = async () => await card.count() > 0 && await page.locator(".phase:enabled").count() > 0;
  for (let i = 1; !await ready() && i < 2000; i++) { await page.evaluate(click, i * 7919); await page.waitForTimeout(5); }
  await page.keyboard.press("Escape"); // nothing is chosen yet
  await card.click();
  await page.locator(".near button.cancel").waitFor();
  assert.equal(await right(page.locator(".phases p")), true);
  await page.locator(".near button").first().waitFor({ state: "detached" });

  // With nothing chosen it offers the next phase, with No selected, and closes that again.
  const offer = page.locator(".ask .box"), phase = () => page.locator(".phase[aria-current]").innerText(), now = await phase();
  await page.waitForTimeout(600);
  await right(page.locator(".phases p"));
  assert.equal(await offer.locator(":focus").innerText().then((t) => t.replace(/^\d/, "")), "No");
  await right(page.locator(".phases p"));
  assert.equal(await offer.count(), 0);
  await right(page.locator(".phases p"));
  await page.keyboard.press("Enter"); // No
  assert.equal(await offer.count(), 0);
  assert.equal(await phase(), now);
  await right(page.locator(".phases p"));
  await offer.getByRole("button", { name: "Yes" }).click();
  await page.waitForFunction((was) => document.querySelector(".phase[aria-current]")?.textContent !== was, now);
  assert.deepEqual(errors, []);
});

test("an open opponent's deck can be looked through before duelling", { timeout: 90000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  const save = newSave(data, data.starters[0]), boss = data.opponents.find((o) => o.bestOf);
  for (const o of data.opponents) if (o.tier < boss.tier) save.wins[o.id] = 1;
  await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), save);
  await press(page, "Campaign", "Duel");
  assert.equal(await page.locator(".opponent.locked .look").count(), 0);
  await page.getByRole("button", { name: `See the cards in ${boss.name}'s deck` }).click();
  // Only the open one: a dialog that was just closed stays in the page for a moment.
  const dialog = page.locator("dialog[open]"), size = (d) => d.main.length + d.extra.length;
  assert.equal(await dialog.locator("ul.cards li").count(), size(boss.deck));
  await dialog.getByRole("button", { name: "Match deck" }).click();
  assert.equal(await dialog.locator("ul.cards li").count(), size(boss.match.deck) + boss.match.side.length);
  assert.ok((await dialog.locator("h3").allInnerTexts()).includes("Side Deck"));
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await dialog.waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
});

test("a mouse reads a card wherever it is drawn, and a ban list can be looked through", { timeout: 90000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  const save = newSave(data, data.starters[0]);
  save.owned[activeDeck(save).main[0]] = 3; // a spare copy, so the storage isn't empty
  await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", JSON.stringify(s)), save);
  await press(page, "Campaign", "Deck Construction");
  const peek = page.locator(".peek");
  // Resting the mouse on a card shows its name and text, and moving off puts that away.
  const reads = async (card) => {
    await page.mouse.move(2, 2);
    assert.equal(await peek.isVisible(), false);
    await card.hover();
    const name = await card.getAttribute("aria-label");
    assert.ok(name.startsWith(await peek.locator("h3").innerText()), name);
    assert.ok(await peek.locator(".text").innerText());
  };
  await page.getByRole("button", { name: /^See the cards on the ban list/ }).click();
  const dialog = page.locator("dialog"), list = data.lists.find((l) => l.era === data.opponents[0].era && l.checkpoint === data.opponents[0].checkpoint);
  assert.equal(await dialog.locator("ul.cards li").count(), Object.keys(list.limits).length);
  await reads(dialog.locator(".card").first()); // over the dialog
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: /^Edit / }).click();
  await reads(page.locator('[data-list="deck-main"] .card').first());
  await reads(page.locator('[data-list="spare"] .card').first());
  await page.getByRole("button", { name: "Close panel" }).click(); // back to the list of decks
  await press(page, "Collection");
  await reads(page.locator(".browse ul .card").nth(3));
  await page.mouse.move(2, 2);
  await page.locator(".read-card .face").hover(); // already read there
  assert.equal(await peek.isVisible(), false);
  assert.deepEqual(errors, []);
});

describe("screens", { concurrency: Math.min(2, availableParallelism()) }, () => { for (const args of mine) nodeTest(...args); });
