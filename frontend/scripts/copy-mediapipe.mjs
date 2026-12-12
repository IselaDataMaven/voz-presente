// Copia el motor WASM de MediaPipe a public/ para servirlo LOCALMENTE (sin CDN, sin red externa).
import { cpSync, existsSync, mkdirSync } from "node:fs";
const src = new URL("../node_modules/@mediapipe/tasks-vision/wasm/", import.meta.url);
const dst = new URL("../public/mediapipe/wasm/", import.meta.url);
if (!existsSync(src)) { console.warn("copy-mediapipe: @mediapipe/tasks-vision no instalado; se omite."); process.exit(0); }
mkdirSync(dst, { recursive: true });
cpSync(src, dst, { recursive: true });
console.log("copy-mediapipe: motor WASM copiado a public/mediapipe/wasm");
