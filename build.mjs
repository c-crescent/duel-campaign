// Bundles the game into one HTML file that opens without a server.
import { build } from "esbuild";
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
let commit = "unknown"; // named in duel records, so a report can be replayed on the version it came from
try { commit = execSync("git describe --always --dirty --abbrev=12", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { /* not a Git checkout */ }
const bundle = async (entry, { format, leaveOut, modules = {} }) => (await build({
  entryPoints: [entry], bundle: true, format, minify: true, write: false, target: "es2022", define: { BUILD: JSON.stringify(commit) },
  external: ["fs", "path", "url", "module", "crypto"],
  plugins: [{ name: "duel-campaign", setup(b) {
    b.onResolve({ filter: leaveOut }, () => ({ path: "unused", namespace: "empty" }));
    b.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "export default null" }));
    b.onResolve({ filter: /^engine-worker-code$/ }, ({ path }) => ({ path, namespace: "text" }));
    b.onLoad({ filter: /.*/, namespace: "text" }, ({ path }) => ({ contents: modules[path], loader: "text" }));
  } }],
})).outputFiles[0].text;
// The engine runs in a worker, whose code travels inside the page as text. The page itself needs neither build of the engine.
const worker = await bundle("engine-worker.js", { format: "iife", leaveOut: /jspi/ });
const page = await bundle("ui.js", { format: "esm", leaveOut: /jspi|ocgcore\.sync/, modules: { "engine-worker-code": worker } });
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
  .replace("/*JS*/", () => safe(page));
mkdirSync("out", { recursive: true });
writeFileSync("out/index.html", html);
console.log(`out/index.html ${(html.length / 1e6).toFixed(1)} MB`);
