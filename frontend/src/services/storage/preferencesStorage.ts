import type { AccessibilityPrefs, CommunicationMode, StoredPreferences, Theme, TextSize } from "@/types";

export const PREFERENCES_KEY = "voz-presente:preferences:v1";

const THEMES: Theme[] = ["light", "dark", "calm", "system"];
const TEXT_SIZES: TextSize[] = ["normal", "large", "xlarge"];
const MODES: CommunicationMode[] = ["text", "pictograms", "audio", "quick"];
export const SPEECH_RATES = [0.75, 1, 1.25, 1.5];

export function defaultPreferences(env?: { reducedMotion?: boolean; moreContrast?: boolean }): StoredPreferences {
  return {
    version: 1,
    theme: "light",
    accessibility: {
      text: "normal",
      contrast: Boolean(env?.moreContrast),
      buttons: false,
      simple: false,
      motion: Boolean(env?.reducedMotion),
      steps: true,
      audio: true,
    },
    communicationModes: ["text", "quick"],
    speechRate: 1,
  };
}

/** Lee preferencias del sistema operativo (movimiento reducido, contraste) solo para definir valores iniciales. */
export function systemEnv() {
  if (typeof window === "undefined" || !window.matchMedia) return {};
  return {
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    moreContrast: window.matchMedia("(prefers-contrast: more)").matches,
  };
}

/** Valida cualquier valor leído del almacenamiento. Descarta campos desconocidos (p. ej. mensajes). */
export function sanitizePreferences(raw: unknown, fallback = defaultPreferences()): StoredPreferences {
  if (!raw || typeof raw !== "object") return fallback;
  const r = raw as Record<string, unknown>;
  const a = (r.accessibility && typeof r.accessibility === "object" ? r.accessibility : {}) as Record<string, unknown>;
  const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
  const accessibility: AccessibilityPrefs = {
    text: TEXT_SIZES.includes(a.text as TextSize) ? (a.text as TextSize) : fallback.accessibility.text,
    contrast: bool(a.contrast, fallback.accessibility.contrast),
    buttons: bool(a.buttons, fallback.accessibility.buttons),
    simple: bool(a.simple, fallback.accessibility.simple),
    motion: bool(a.motion, fallback.accessibility.motion),
    steps: bool(a.steps, fallback.accessibility.steps),
    audio: bool(a.audio, fallback.accessibility.audio),
  };
  const modes = Array.isArray(r.communicationModes)
    ? (r.communicationModes.filter((m): m is CommunicationMode => MODES.includes(m as CommunicationMode)))
    : fallback.communicationModes;
  return {
    version: 1,
    theme: THEMES.includes(r.theme as Theme) ? (r.theme as Theme) : fallback.theme,
    accessibility,
    communicationModes: [...new Set(modes)],
    speechRate: SPEECH_RATES.includes(r.speechRate as number) ? (r.speechRate as number) : fallback.speechRate,
  };
}

function getStorage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null; // modo privado o almacenamiento bloqueado
  }
}

export function loadPreferences(storage: Storage | null = getStorage()): StoredPreferences {
  const fallback = defaultPreferences(systemEnv());
  if (!storage) return fallback;
  try {
    const text = storage.getItem(PREFERENCES_KEY);
    return text ? sanitizePreferences(JSON.parse(text), fallback) : fallback;
  } catch {
    return fallback;
  }
}

export function savePreferences(prefs: StoredPreferences, storage: Storage | null = getStorage()): boolean {
  if (!storage) return false;
  try {
    storage.setItem(PREFERENCES_KEY, JSON.stringify(sanitizePreferences(prefs)));
    return true;
  } catch {
    return false;
  }
}

export function clearPreferences(storage: Storage | null = getStorage()): void {
  try {
    storage?.removeItem(PREFERENCES_KEY);
  } catch {
    /* sin acción: no hay nada que limpiar */
  }
}
