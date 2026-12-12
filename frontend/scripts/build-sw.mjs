// Genera dist/sw.js a partir de la plantilla, con la lista exacta de archivos de la compilación.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else files.push(full);
  }
})(dist);

const rel = (f) => "/" + relative(dist, f).split(sep).join("/");
const precache = files
  .map((f) => ({ f, url: rel(f) }))
  .filter(({ url }) => url !== "/sw.js" && !url.endsWith(".map") && !url.startsWith("/lsm/videos/") && !url.startsWith("/mediapipe/") && !url.startsWith("/models/"))
  .sort((a, b) => a.url.localeCompare(b.url));

const hash = createHash("sha256");
for (const { f, url } of precache) { hash.update(url); hash.update(readFileSync(f)); }
const version = hash.digest("hex").slice(0, 12);

const template = readFileSync(new URL("./sw.template.js", import.meta.url), "utf8");
const sw = template.replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(precache.map((p) => p.url), null, 2));
writeFileSync(join(dist, "sw.js"), sw);
console.log(`sw.js generado · versión ${version} · ${precache.length} archivos en precaché`);
