// Servidor estático mínimo (sin dependencias) para la demo local de VOZ PRESENTE. Requiere Node 18+.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "app");
const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".md": "text/plain; charset=utf-8" };

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  let file = normalize(join(root, decodeURIComponent(url.pathname)));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(root, "index.html");
  const headers = {
    "Content-Type": types[extname(file)] || "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": file.endsWith("sw.js") || file.endsWith("index.html") ? "no-cache" : "public, max-age=31536000, immutable",
  };
  res.writeHead(200, headers).end(readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log(`\nVOZ PRESENTE (demo) en http://localhost:${port}\nCtrl + C para detener.\n`));
