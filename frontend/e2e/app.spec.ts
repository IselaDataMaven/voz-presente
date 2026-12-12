import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";

const ROUTES = ["/", "#/preferencias", "#/inicio", "#/mi-comunicacion", "#/mensajes-rapidos", "#/escribir", "#/audio", "#/pictogramas",
  "#/dolor-o-molestia", "#/estoy-recibiendo-atencion", "#/recepcion-demostracion", "#/lengua-de-senas-mexicana", "#/accesibilidad", "#/privacidad", "#/finalizar"];
const SIZES = [{ n: "desktop", width: 1440, height: 900 }, { n: "tablet", width: 768, height: 1024 }, { n: "mobile", width: 390, height: 844 }];
const THEMES = ["light", "dark", "calm"];

mkdirSync("e2e/screenshots", { recursive: true });

for (const s of SIZES) {
  test(`sin desbordamiento horizontal en todas las rutas · ${s.n} ${s.width}px`, async ({ page }) => {
    await page.setViewportSize({ width: s.width, height: s.height });
    for (const r of ROUTES) {
      await page.goto("/" + (r.startsWith("#") ? r : ""));
      await page.waitForSelector("h1");
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${r} @${s.width}`).toBeLessThanOrEqual(0);
      if (["/", "#/inicio", "#/mi-comunicacion", "#/estoy-recibiendo-atencion", "#/lengua-de-senas-mexicana"].includes(r)) {
        await page.screenshot({ path: `e2e/screenshots/${s.n}-${r.replace(/[#/]/g, "") || "bienvenida"}.png`, fullPage: true });
      }
    }
  });
}

for (const theme of THEMES) {
  test(`axe (WCAG A/AA) sin violaciones · tema ${theme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // evita medir colores a mitad de una transición
    await page.goto("/");
    await page.evaluate((t) => localStorage.setItem("voz-presente:preferences:v1", JSON.stringify({ version: 1, theme: t })), theme);
    for (const r of ROUTES) {
      await page.goto("/" + (r.startsWith("#") ? r : ""));
      await page.reload();
      await page.waitForSelector("h1");
      const res = await new AxeBuilder({ page })
        .exclude(".choice-number") // numeral decorativo aria-hidden (exento por ser decoración pura)
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const summary = res.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
      expect(summary, `${r} [${theme}]`).toEqual([]);
    }
  });
}

test("cambio de temas desde la barra y persistencia tras recargar", async ({ page }) => {
  await page.goto("/#/inicio");
  await page.getByRole("button", { name: "Tema oscuro" }).click();
  await expect(page.locator("html")).toHaveClass(/theme-dark/);
  await page.getByRole("button", { name: "Tema baja estimulación" }).click();
  await expect(page.locator("html")).toHaveClass(/theme-calm/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/theme-calm/);
});

test("el texto grande agranda realmente el texto", async ({ page }) => {
  await page.goto("/#/accesibilidad");
  const size = () => page.locator("h1").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  const small = await page.locator(".eyebrow").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  await page.getByRole("button", { name: /Muy grande/ }).click();
  const big = await page.locator(".eyebrow").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(big).toBeGreaterThan(small);
  expect(await size()).toBeGreaterThan(0);
});

test("flujo de atención en móvil con vista ampliada", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/estoy-recibiendo-atencion");
  await page.getByRole("button", { name: /Necesito ayuda/ }).first().click();
  await page.getByRole("button", { name: /Mostrar en pantalla completa/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Necesito ayuda.");
  await page.screenshot({ path: "e2e/screenshots/mobile-presentacion.png" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("sin cámara ni micrófono: la app nunca los solicita", async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__media = 0;
    const md = navigator.mediaDevices;
    if (md) md.getUserMedia = (() => { (window as any).__media++; return Promise.reject(new Error("bloqueado")); }) as never;
  });
  for (const r of ROUTES) { await page.goto("/" + (r.startsWith("#") ? r : "")); await page.waitForSelector("h1"); }
  expect(await page.evaluate(() => (window as any).__media)).toBe(0);
});

test("funciona sin conexión tras la primera carga (Service Worker)", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).length)).toBeGreaterThan(0);
  await page.reload(); // ya controlada por el SW
  await context.setOffline(true);
  await page.goto("/#/estoy-recibiendo-atencion");
  await page.reload();
  await expect(page.getByRole("heading", { name: "¿Qué necesitas comunicar?" })).toBeVisible();
  await page.getByRole("button", { name: "No lo sé." }).click();
  await page.getByRole("button", { name: /Mostrar en pantalla completa/ }).click();
  await expect(page.getByRole("dialog")).toContainText("No lo sé.");
  await page.keyboard.press("Escape");
  await expect(page.getByText(/Sin conexión/)).toBeVisible();
  // El caché nunca contiene mensajes del usuario.
  const cached = await page.evaluate(async () => { const out: string[] = []; for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) out.push(r.url); } return out; });
  expect(cached.some((u) => /api|message/i.test(u))).toBe(false);
  await context.setOffline(false);
});
