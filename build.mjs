// Bundles the game into one HTML file that opens without a server.
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
let commit = "unknown"; // named in duel records, so a report can be replayed on the version it came from
try { commit = execSync("git describe --always --dirty --abbrev=12", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { /* not a Git checkout */ }
const { outputFiles } = await build({
  entryPoints: ["ui.js"], bundle: true, format: "esm", minify: true, write: false, target: "es2022", define: { BUILD: JSON.stringify(commit) },
  external: ["fs", "path", "url", "module", "crypto"],
  plugins: [{ name: "sync-engine-only", setup(b) { // leave out the unused async build of the engine
    b.onResolve({ filter: /jspi/ }, () => ({ path: "jspi", namespace: "empty" }));
    b.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "export default null" }));
  } }],
});
const safe = (s) => s.replace(/<\/script/gi, "<\\/script");
const data = readFileSync("data.json", "utf8").replaceAll("<", "\\u003c");
// url(font:package/file) in style.css becomes the font itself, so the page needs no other files.
const css = readFileSync("style.css", "utf8").replace(/url\(font:([^)]+)\)/g, (_, f) => {
  const [pkg, file] = f.split("/");
  return `url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${pkg}/files/${file}.woff2`, "base64")})`;
});
const html = readFileSync("index.html", "utf8")
  .replace("/*CSS*/", () => css)
  .replace("/*DATA*/", () => data)
  .replace("/*JS*/", () => safe(outputFiles[0].text));
mkdirSync("out", { recursive: true });
writeFileSync("out/index.html", html);
console.log(`out/index.html ${(html.length / 1e6).toFixed(1)} MB`);
