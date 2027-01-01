// Puts the built game where the app expects it, and gives the app its version: 0.4.0 in the game's package.json and
// run 123 of the workflow make 0.4.123, so every published build is newer than the one before.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const here = import.meta.dirname, read = (file) => JSON.parse(readFileSync(file, "utf8"));
const [major, minor] = read(join(here, "../package.json")).version.split(".");
const file = join(here, "package.json"), pkg = read(file);
if (process.env.BUILD_NUMBER) {
  pkg.version = `${major}.${minor}.${process.env.BUILD_NUMBER}`;
  writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
}
mkdirSync(join(here, "game"), { recursive: true });
copyFileSync(join(here, "../out/index.html"), join(here, "game/index.html"));
console.log(`YGO Classic ${pkg.version}`);
