// Plays whole duels on the built page by clicking what a player could click. Needs Chrome, or CHROME_PATH.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import { loadRecord, replayDuel } from "./engine.js";

const data = JSON.parse(readFileSync("data.json", "utf8"));
const local = process.env.CHROME_PATH ?? (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : null);
let browser;
before(async () => { browser = await chromium.launch(local ? { executablePath: local } : { channel: "chrome" }); });
after(() => browser?.close());

// Runs in the page: one click, chosen by a seeded generator.
function click(seed) {
  let s = seed;
  const roll = (n) => { s = (Math.imul(s, 48271) >>> 0) % 2147483647; return s % n; };
  if (document.querySelector("main.result")) return true;
  const buttons = [...document.querySelectorAll(".dock .buttons button:not([disabled])")];
  const confirm = buttons.find((b) => /^(Confirm|Tribute)$/.test(b.textContent));
  const useful = buttons.filter((b) => !/^(Back|Close pile|Cancel|End this duel)$/.test(b.textContent));
  const cards = [...document.querySelectorAll("button.card.can:not(.picked)")];
  const choosing = buttons.some((b) => b.textContent === "Back");
  if (confirm) confirm.click();
  else if (!choosing && cards.length && (roll(10) < 7 || !useful.length)) cards[roll(cards.length)].click();
  else if (useful.length) useful[roll(useful.length)].click();
  return false;
}

async function open(options, file = "out/index.html") {
  const page = await (await browser.newContext(options)).newPage(), errors = [];
  await page.route(/^https?:/, (r) => r.abort()); // card pictures may be blocked; the game must work without them
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/ERR_FAILED/.test(m.text())) errors.push(m.text()); });
  await page.addInitScript(() => { const wait = window.setTimeout; window.setTimeout = (f, ms, ...a) => wait(f, Math.min(ms ?? 0, 5), ...a); }); // skip the pauses
  await page.goto(pathToFileURL(file).href);
  return { page, errors };
}
const record = async (page, press) => { const [file] = await Promise.all([page.waitForEvent("download"), press()]); return loadRecord(readFileSync(await file.path(), "utf8")); };

for (const [name, deck, rival, options] of [["computer", "Joey", "Pegasus", { viewport: { width: 1280, height: 800 } }], ["phone", "Pegasus", "Joey", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]])
  test(`a whole duel on a ${name}, and its record replays to the same result`, { timeout: 90000 }, async () => {
    const { page, errors } = await open(options);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, "the deck choice scrolls sideways");
    await page.getByRole("button", { name: `Play ${deck}`, exact: true }).click();
    await page.locator("#rival").selectOption({ label: rival });
    await page.getByRole("button", { name: "Start the duel" }).click();
    let over = false;
    for (let i = 1; !over && i < 4000; i++) { over = await page.evaluate(click, i * 7919); await page.waitForTimeout(5); }
    if (!over) assert.fail(`the duel didn't finish: ${await page.evaluate(() => document.querySelector(".dock")?.innerText ?? "no duel on screen")}`);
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

test("the deck choice lists every card, and never leaves both sides with a deck by accident", async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await page.locator("section.choice", { hasText: "Joey" }).getByRole("button", { name: "See the cards" }).click();
  assert.equal(await page.locator("dialog ul.cards li").count(), 50);
  await page.locator("dialog").getByRole("button", { name: "Thousand Dragon", exact: true }).click();
  await page.locator("dialog").getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Play Kaiba", exact: true }).click(); // the computer had Kaiba, so it takes Yugi
  assert.equal(await page.locator("#rival option:checked").innerText(), "Yugi");
  assert.equal(await page.locator("#deck-1").getAttribute("aria-pressed"), "true");
  assert.deepEqual(errors, []);
});

test("a record can be saved during a duel, and giving up returns to the start", { timeout: 60000 }, async () => {
  const { page, errors } = await open({ viewport: { width: 1280, height: 800 } });
  await page.getByRole("button", { name: "Start the duel" }).click();
  await page.locator(".dock .buttons button").first().waitFor();
  await page.locator("#menu").click();
  const saved = await record(page, () => page.getByRole("button", { name: "Save duel record" }).click());
  assert.equal(saved.decks.length, 2);
  await page.getByRole("button", { name: "Give up" }).click();
  await page.getByRole("button", { name: "Give up this duel?" }).click();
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
  const { page, errors } = await open({ viewport: { width: 390, height: 844 } }, file);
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
  await page.getByRole("button", { name: "Give up this duel?" }).click();
  await page.getByRole("button", { name: "Start the duel" }).waitFor();
  assert.deepEqual(errors, []);
});
