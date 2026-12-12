// Verifica la compilación de producción: rutas, recursos estáticos, PWA y ausencia de recursos externos.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const dist = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const errors = [];
const ok = (msg) => console.log("  ✓ " + msg);
const fail = (msg) => { errors.push(msg); console.log("  ✗ " + msg); };
const exists = (p) => existsSync(join(dist, p.replace(/^\//, "")));

console.log("Verificando dist/ ...");

// 1) index.html y referencias locales
const htmlPath = join(dist, "index.html");
if (!existsSync(htmlPath)) { fail("falta dist/index.html"); process.exit(1); }
const html = readFileSync(htmlPath, "utf8");
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
for (const ref of refs) {
  if (/^(https?:)?\/\//.test(ref)) { fail(`index.html referencia un recurso externo: ${ref}`); continue; }
  if (ref.startsWith("#") || ref.startsWith("data:")) continue;
  exists(ref) ? ok(`index.html → ${ref}`) : fail(`index.html referencia un archivo inexistente: ${ref}`);
}

// 2) Manifest e iconos
if (!exists("manifest.webmanifest")) fail("falta manifest.webmanifest");
else {
  const m = JSON.parse(readFileSync(join(dist, "manifest.webmanifest"), "utf8"));
  for (const key of ["name", "short_name", "start_url", "display", "icons"]) m[key] ? ok(`manifest.${key}`) : fail(`manifest sin ${key}`);
  for (const icon of m.icons ?? []) exists(icon.src) ? ok(`icono ${icon.src}`) : fail(`icono inexistente ${icon.src}`);
  if (!(m.icons ?? []).some((i) => i.sizes === "512x512")) fail("falta icono 512x512");
  if (!(m.icons ?? []).some((i) => i.purpose === "maskable")) fail("falta icono maskable");
}

// 3) Service Worker y lista de precaché
if (!exists("sw.js")) fail("falta sw.js");
else {
  const sw = readFileSync(join(dist, "sw.js"), "utf8");
  const list = JSON.parse(sw.match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]);
  list.includes("/index.html") ? ok("precaché incluye /index.html") : fail("precaché sin /index.html");
  list.some((u) => u.endsWith(".js") && u.startsWith("/assets/")) ? ok("precaché incluye JS") : fail("precaché sin JS");
  list.some((u) => u.endsWith(".css")) ? ok("precaché incluye CSS") : fail("precaché sin CSS");
  list.some((u) => u.endsWith(".woff2")) ? ok("precaché incluye fuente Inter local") : fail("precaché sin fuentes");
  for (const u of list) if (!exists(u)) fail(`precaché apunta a un archivo inexistente: ${u}`);
  ok(`${list.length} archivos en precaché, todos existen`);
}

// 4) Sin recursos externos / rastreadores / mapas de código
const all = [];
(function walk(d) { for (const n of readdirSync(d)) { const f = join(d, n); statSync(f).isDirectory() ? walk(f) : all.push(f); } })(dist);
const BAD = /(fonts\.googleapis|fonts\.gstatic|googletagmanager|google-analytics|facebook\.net|hotjar|segment\.io|sentry\.io|mixpanel)/i;
for (const f of all) {
  const rel = relative(dist, f);
  if (rel.endsWith(".map")) fail(`mapa de código publicado: ${rel}`);
  if (/\.(html|css|js|mjs|webmanifest)$/.test(rel) && BAD.test(readFileSync(f, "utf8"))) fail(`dominio externo/rastreador en ${rel}`);
  if (/(^|\/)\.env/.test(rel)) fail(`archivo .env en dist: ${rel}`);
}
ok(`${all.length} archivos revisados (sin mapas, .env ni dominios de rastreo)`);

if (errors.length) { console.error(`\n${errors.length} problema(s) en dist/`); process.exit(1); }
console.log("\ndist/ verificado correctamente.");
