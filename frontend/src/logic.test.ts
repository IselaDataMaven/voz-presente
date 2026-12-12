import { describe, expect, it, vi } from "vitest";
import { defaultPreferences, sanitizePreferences, loadPreferences, savePreferences, PREFERENCES_KEY } from "@/services/storage/preferencesStorage";
import { hashToRoute, ROUTES, ROUTE_IDS, routeToHash } from "@/app/routes/routes";
import { isResourceAvailable, unavailableReasons } from "@/features/lsm/availability";
import { LSM_CATALOG, availableResources } from "@/features/lsm/catalog";
import type { LsmResource } from "@/features/lsm/types";
import { stopAllTracks, toShareableMessage, LSM_CAMERA_FEATURE } from "@/features/lsm/camera/contracts";
import { buildStatement, HIT_REGION } from "@/features/body-map/regions";
import { messagesByCategory, MESSAGE_CATEGORIES } from "@/features/communication/data/messages";
import { simplifyText } from "@/services/api/simplifyClient";
import { pickSpanishVoice } from "@/services/speech/speechService";
import { ALL_HOSPITAL_MESSAGES } from "@/features/hospital/data/hospitalMessages";

const validated: LsmResource = {
  id: "x", category: "respuestas", title: "T", writtenEquivalent: "T.", description: "d",
  video: { src: "/lsm/videos/x.mp4", captions: [{ src: "/lsm/captions/x.es.vtt", lang: "es", label: "Español" }] },
  source: { name: "Fuente", license: "Autorizado" },
  validation: { status: "validated", validatedBy: ["Intérprete A"], validatedAt: "2026-01-01" },
};

describe("preferencias", () => {
  it("sanea valores inválidos y descarta campos desconocidos", () => {
    const p = sanitizePreferences({ theme: "neon", message: "secreto", accessibility: { text: "huge", contrast: "yes" }, speechRate: 9 });
    expect(p.theme).toBe("light");
    expect(p.accessibility.text).toBe("normal");
    expect(p.speechRate).toBe(1);
    expect(JSON.stringify(p)).not.toContain("secreto");
  });
  it("guarda y carga solo preferencias", () => {
    const store = new Map<string, string>();
    const s = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } as unknown as Storage;
    const p = { ...defaultPreferences(), theme: "calm" as const };
    expect(savePreferences(p, s)).toBe(true);
    expect(loadPreferences(s).theme).toBe("calm");
    expect([...store.keys()]).toEqual([PREFERENCES_KEY]);
  });
  it("tolera JSON corrupto", () => {
    const s = { getItem: () => "{no json" } as unknown as Storage;
    expect(loadPreferences(s).theme).toBe("light");
  });
});

describe("rutas", () => {
  it("cada ruta tiene hash único y ida y vuelta", () => {
    const paths = ROUTE_IDS.map((id) => ROUTES[id].path);
    expect(new Set(paths).size).toBe(ROUTE_IDS.length);
    ROUTE_IDS.forEach((id) => expect(hashToRoute(routeToHash(id))).toBe(id));
  });
  it("vacío = bienvenida, desconocido = null", () => {
    expect(hashToRoute("")).toBe("welcome");
    expect(hashToRoute("#/no-existe")).toBeNull();
  });
});

describe("LSM", () => {
  it("el catálogo incluido no publica ningún recurso sin validar", () => {
    expect(availableResources()).toHaveLength(0);
    LSM_CATALOG.resources.forEach((r) => expect(isResourceAvailable(r)).toBe(false));
  });
  it("acepta un recurso completo y validado", () => expect(isResourceAvailable(validated)).toBe(true));
  it.each([
    ["sin validar", { validation: { status: "pending", validatedBy: [] } }],
    ["sin revisores", { validation: { status: "validated", validatedBy: [], validatedAt: "2026-01-01" } }],
    ["sin fuente", { source: null }],
    ["sin video", { video: null }],
    ["sin subtítulos", { video: { src: "/a.mp4", captions: [] } }],
    ["url insegura", { video: { src: "javascript:alert(1)", captions: [{ src: "/a.vtt", lang: "es", label: "x" }] } }],
  ])("marca no disponible: %s", (_n, patch) => {
    const r = { ...validated, ...patch } as LsmResource;
    expect(isResourceAvailable(r)).toBe(false);
    expect(unavailableReasons(r).length).toBeGreaterThan(0);
  });
});

describe("contratos de cámara LSM", () => {
  const rec = { status: "recognized", proposal: "Hola", scope: "manual-alphabet", confidenceCalibrated: false } as const;
  it("sin confirmación no hay mensaje", () => {
    expect(toShareableMessage(rec, null)).toBeNull();
    expect(toShareableMessage(rec, { decision: "discarded" })).toBeNull();
  });
  it("confirmado o corregido sí", () => {
    expect(toShareableMessage(rec, { decision: "confirmed" })).toBe("Hola");
    expect(toShareableMessage(rec, { decision: "corrected", text: " Adiós " })).toBe("Adiós");
  });
  it("no reconocido nunca se convierte en mensaje", () => {
    expect(toShareableMessage({ status: "not-recognized", scope: "manual-alphabet" }, { decision: "confirmed" })).toBeNull();
  });
  it("detiene todas las pistas y la función está apagada", () => {
    const stop = vi.fn();
    expect(stopAllTracks({ getTracks: () => [{ stop }, { stop }] })).toBe(2);
    expect(stop).toHaveBeenCalledTimes(2);
    expect(LSM_CAMERA_FEATURE.enabled).toBe(false);
  });
});

describe("mapa corporal", () => {
  it("lateralidad: izquierda de pantalla = derecha de la persona en vista frontal", () => {
    expect(HIT_REGION.front.armScreenLeft).toBe("arm-right");
    expect(HIT_REGION.back.armScreenLeft).toBe("arm-left");
    expect(HIT_REGION.front.legScreenRight).toBe("leg-left");
  });
  it("redacta sin interpretar", () => {
    expect(buildStatement("chest", 3)).toBe("Tengo una molestia en el pecho, con intensidad 3 de 5.");
    expect(buildStatement("arm-left", 0)).toBe("Tengo una molestia en el brazo izquierdo.");
    expect(buildStatement("nada", 1)).toBe("");
  });
});

describe("mensajes", () => {
  it("cada categoría tiene mensajes y el filtro funciona", () => {
    MESSAGE_CATEGORIES.forEach((c) => expect(messagesByCategory(c.id).length).toBeGreaterThan(0));
    expect(messagesByCategory("yesno").map((m) => m.text)).toEqual(["Sí.", "No.", "No lo sé.", "Espera."]);
  });
  it("mensajes de atención con id único", () => {
    const ids = ALL_HOSPITAL_MESSAGES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("cliente de simplificación", () => {
  const base = "https://api.test";
  const res = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status }));
  it("no configurado / sin conexión", async () => {
    expect(await simplifyText("hola", { baseUrl: "" })).toEqual({ status: "unavailable", reason: "not-configured" });
    expect(await simplifyText("hola", { baseUrl: base, online: false })).toEqual({ status: "unavailable", reason: "offline" });
  });
  it("valida vacío y longitud sin llamar a la red", async () => {
    const f = vi.fn();
    expect(await simplifyText("  ", { baseUrl: base, online: true, fetchImpl: f })).toMatchObject({ reason: "empty" });
    expect(await simplifyText("a".repeat(501), { baseUrl: base, online: true, fetchImpl: f })).toMatchObject({ reason: "too-long" });
    expect(f).not.toHaveBeenCalled();
  });
  it("éxito, 503, 429, 500 y red caída", async () => {
    const o = { baseUrl: base, online: true };
    const ok = await simplifyText("texto", { ...o, fetchImpl: vi.fn(() => res(200, { status: "ok", proposal: " simple " })) as never });
    expect(ok).toEqual({ status: "ok", original: "texto", proposal: "simple" });
    expect(await simplifyText("t", { ...o, fetchImpl: vi.fn(() => res(503, {})) as never })).toEqual({ status: "unavailable", reason: "service-not-configured" });
    expect(await simplifyText("t", { ...o, fetchImpl: vi.fn(() => res(429, {})) as never })).toMatchObject({ reason: "rate-limited" });
    expect(await simplifyText("t", { ...o, fetchImpl: vi.fn(() => res(500, {})) as never })).toMatchObject({ reason: "server" });
    expect(await simplifyText("t", { ...o, fetchImpl: vi.fn(() => Promise.reject(new Error("x"))) as never })).toMatchObject({ reason: "network" });
  });
  it("envía consentimiento, sin cookies", async () => {
    const f = vi.fn(() => res(200, { status: "ok", proposal: "p" }));
    await simplifyText("hola", { baseUrl: base, online: true, fetchImpl: f as never });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.test/messages/simplify");
    expect(JSON.parse(init.body as string)).toEqual({ text: "hola", consent: true });
    expect(init.credentials).toBe("omit");
  });
});

describe("voz", () => {
  it("prefiere es-MX, luego es-*", () => {
    expect(pickSpanishVoice([{ lang: "en-US", name: "a" }, { lang: "es-ES", name: "b" }, { lang: "es_MX", name: "c" }])?.name).toBe("c");
    expect(pickSpanishVoice([{ lang: "en-US", name: "a" }])).toBeNull();
  });
});
