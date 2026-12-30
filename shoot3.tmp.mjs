import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as C from "./campaign.js";
const data = JSON.parse(readFileSync("data.json", "utf8"));
const OUT = process.env.OUT;
const click = eval("(" + readFileSync("screens.test.mjs", "utf8").match(/function click\(seed\) \{[\s\S]*?\n\}/)[0] + ")");
const save = C.newSave(data, data.starters[0]); save.dp = 5000; for (const o of data.opponents.slice(0, 5)) save.wins[o.id] = 1;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", proxy: { server: process.env.HTTPS_PROXY } });
const sizes = { land: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, small: { viewport: { width: 740, height: 340 }, hasTouch: true, isMobile: true }, desk: { viewport: { width: 1280, height: 800 } } };
for (const [size, o] of Object.entries(sizes)) {
  const page = await (await browser.newContext(o)).newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  const url = pathToFileURL("out/index.html").href;
  const press = (n) => page.getByRole("button", { name: n, exact: true }).first().click({ timeout: 4000 });
  const shot = async (n, w = 1500) => { await page.waitForTimeout(w); await page.screenshot({ path: `${OUT}/${size}-${n}.png` }); };
  const home = async () => { await page.goto(url); await page.waitForSelector(".menu"); };
  try {
    await home(); await press("Campaign"); await shot("01-new", 3500);
    await page.evaluate((s) => localStorage.setItem("ygo-campaign-save", s), JSON.stringify(save));
    await home(); await press("Settings"); await shot("02-settings", 500);
    await home(); await press("Campaign"); await press("Shop"); await shot("03-shop", 3000);
    await page.getByRole("tab", { name: "Starter decks" }).click(); await page.locator(".offers .act:enabled").first().click(); await shot("04-buydeck", 800);
    await press("Cancel"); await press("Collection"); await shot("05-collection", 3000); await page.locator(".browse .card").first().click(); await press("Deck Construction"); await shot("06-deck", 2000);
    await home(); await press("Free Duel"); await press("Starter Decks"); await press("Start the duel"); await shot("07-duel", 6000);
    for (let i = 0; i < 8 && !(await page.locator(".phase:enabled").count()); i++) { const b = page.locator(".ask .act.main"); if (await b.count()) await b.first().click(); await page.waitForTimeout(1500); }
    await page.locator(".hand .card.can").first().click(); await shot("08-tapped", 900);
    let popup = false;
    for (let i = 1; i < 800 && !popup; i++) { popup = await page.locator(".ask .box").count() > 0; if (!popup) { if (await page.locator("main.result").count()) await press("Duel again"); await page.evaluate(click, i * 7919); await page.waitForTimeout(40); } }
    await shot("09-popup", 600);
    await page.locator("#menu").click(); await press("Give up"); await shot("10-giveup", 500);
    // a campaign win screen, with its cards
    await home(); await press("Campaign"); await press("Duel"); await press("Duel Pim");
    for (let i = 1; i < 20000 && !(await page.locator("main.over").count()); i++) { await page.evaluate(click, i * 7919); await page.waitForTimeout(5); }
    await shot("11-over", 2000);
  } catch (e) { console.log(size, e.message.split("\n")[0]); }
  if (errors.length) console.log(errors);
}
await browser.close();
