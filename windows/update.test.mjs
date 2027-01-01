// Installs the app on this Windows machine, then offers it a newer version from a local server, as GitHub would.
// Needs two builds: dist-old, and the newer dist. It installs and removes the real app, so it is meant for CI.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { _electron } from "playwright-core";

const here = import.meta.dirname, local = process.env.LOCALAPPDATA, home = join(local, "Programs", "ygo-classic");
const exe = join(home, "YGO Classic.exe");
const version = (dist) => /^version: (.+)$/m.exec(readFileSync(join(here, dist, "latest.yml"), "utf8"))[1].trim();
const installer = (dist) => join(here, dist, readdirSync(join(here, dist)).find((f) => /^YGO-Classic-Setup-.*\.exe$/.test(f)));
const until = async (what, ready, seconds = 120) => {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await new Promise((r) => setTimeout(r, 500))) { try { if (await ready()) return; } catch { /* not yet */ } }
  throw new Error(`Gave up waiting for ${what}`);
};
const launch = async () => {
  const app = await _electron.launch({ executablePath: exe });
  app.process().stdout.on("data", (d) => process.stdout.write(`  app: ${d}`));
  app.process().stderr.on("data", (d) => process.stdout.write(`  app: ${d}`));
  const page = await app.firstWindow();
  await page.getByRole("button", { name: "Free Duel" }).waitFor();
  assert.equal(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle()), "YGO Classic");
  return { app, page, version: await app.evaluate(({ app }) => app.getVersion()) };
};

const [before, after] = [version("dist-old"), version("dist")];
assert.notEqual(before, after);
const server = createServer((req, res) => {
  const file = join(here, "dist", decodeURIComponent(new URL(req.url, "http://x").pathname));
  console.log(`  server: ${req.method} ${req.url} ${req.headers.range ?? ""}`);
  if (!existsSync(file)) return res.writeHead(404).end();
  const size = statSync(file).size, [, a, b] = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "") ?? [];
  const start = Number(a ?? 0), end = b ? Number(b) : size - 1;
  res.writeHead(a ? 206 : 200, { "content-length": end - start + 1, ...(a && { "content-range": `bytes ${start}-${end}/${size}` }) });
  createReadStream(file, { start, end }).pipe(res);
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));

console.log(`Installing ${before}`);
assert.equal(spawnSync(installer("dist-old"), ["/S"]).status, 0);
assert.ok(existsSync(exe), "the app was not installed");
const feed = join(home, "resources", "app-update.yml"), published = readFileSync(feed, "utf8");
assert.match(published, /releases\/download\/windows/);
writeFileSync(feed, published.replace(/^url: .*$/m, `url: http://127.0.0.1:${server.address().port}`));

const old = await launch();
assert.equal(old.version, before);
await old.page.evaluate(() => localStorage.setItem("update-test", "kept"));
await until("the download", () => existsSync(join(local, "ygo-classic-updater", "pending", "update-info.json")));
console.log("Downloaded. Closing the app");
await old.app.close();
await until("the new version to be installed", () => {
  // The installer replaces the folder, and with it the address set above.
  return readFileSync(feed, "utf8").includes("releases/download/windows") && spawnSync("powershell", ["-NoProfile", "-Command", "@(Get-Process | Where-Object Name -like 'YGO-Classic-Setup*').Count"], { encoding: "utf8" }).stdout.trim() === "0" && existsSync(exe);
});

const now = await launch();
assert.equal(now.version, after);
assert.equal(await now.page.evaluate(() => localStorage.getItem("update-test")), "kept", "the save was lost");
// A duel starts, so the engine runs inside the app.
await now.page.getByRole("button", { name: "Free Duel" }).click();
await now.page.getByRole("button", { name: "Starter Decks" }).click();
await now.page.getByRole("button", { name: "Start the duel" }).click();
await now.page.locator(".phases").waitFor();
await now.page.screenshot({ path: join(here, "dist", "updated.png") });
await now.app.evaluate(({ dialog }) => { dialog.showMessageBoxSync = () => 0; }); // "Leave"
await now.app.close();
server.close();
spawnSync(join(home, "Uninstall YGO Classic.exe"), ["/S"]);
console.log(`Updated ${before} to ${after} by itself, and kept the save`);
process.exit(0);
