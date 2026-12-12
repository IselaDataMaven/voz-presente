import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AccessibilityPrefs, CommunicationMode, ResolvedTheme, StoredPreferences, Theme } from "@/types";
import { clearPreferences, defaultPreferences, loadPreferences, savePreferences } from "@/services/storage/preferencesStorage";

interface PreferencesContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  accessibility: AccessibilityPrefs;
  communicationModes: CommunicationMode[];
  speechRate: number;
  setTheme: (t: Theme) => void;
  setAccessibility: (p: AccessibilityPrefs) => void;
  setCommunicationModes: (m: CommunicationMode[]) => void;
  setSpeechRate: (r: number) => void;
  /** Borra las preferencias guardadas en este dispositivo y restablece valores iniciales. */
  forgetPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function systemTheme(): ResolvedTheme {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Clases de apariencia que se aplican a <html>, de modo que también cubren el fondo fuera de la app. */
export function appearanceClasses(theme: ResolvedTheme, a: AccessibilityPrefs): string[] {
  return [
    `theme-${theme}`,
    `text-${a.text}`,
    a.contrast ? "high-contrast" : "",
    a.buttons ? "large-buttons" : "",
    a.simple ? "simple-ui" : "",
    a.motion ? "reduced-motion" : "",
    !a.audio ? "no-audio" : "",
  ].filter(Boolean);
}

const MANAGED = /^(theme-|text-|high-contrast$|large-buttons$|simple-ui$|reduced-motion$|no-audio$)/;

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [initial] = useState<StoredPreferences>(() => loadPreferences());
  const [theme, setTheme] = useState<Theme>(initial.theme);
  const [accessibility, setAccessibility] = useState<AccessibilityPrefs>(initial.accessibility);
  const [communicationModes, setCommunicationModes] = useState<CommunicationMode[]>(initial.communicationModes);
  const [speechRate, setSpeechRate] = useState(initial.speechRate);
  const [system, setSystem] = useState<ResolvedTheme>(systemTheme);
  const [forgotten, setForgotten] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = () => setSystem(mq.matches ? "dark" : "light");
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const resolvedTheme: ResolvedTheme = theme === "system" ? system : theme;

  useEffect(() => {
    const root = document.documentElement;
    [...root.classList].filter((c) => MANAGED.test(c)).forEach((c) => root.classList.remove(c));
    root.classList.add(...appearanceClasses(resolvedTheme, accessibility));
    root.style.colorScheme = resolvedTheme === "light" ? "light" : "dark";
  }, [resolvedTheme, accessibility]);

  // Solo se guardan preferencias de apariencia/accesibilidad. Nunca mensajes ni selecciones.
  useEffect(() => {
    if (forgotten) return;
    savePreferences({ version: 1, theme, accessibility, communicationModes, speechRate });
  }, [theme, accessibility, communicationModes, speechRate, forgotten]);

  const forgetPreferences = useCallback(() => {
    const d = defaultPreferences();
    setForgotten(true);
    clearPreferences();
    setTheme(d.theme);
    setAccessibility(d.accessibility);
    setCommunicationModes(d.communicationModes);
    setSpeechRate(d.speechRate);
  }, []);

  // Cualquier cambio posterior vuelve a habilitar el guardado local.
  const wrap = <T,>(fn: (v: T) => void) => (v: T) => { setForgotten(false); fn(v); };

  const value = useMemo<PreferencesContextValue>(() => ({
    theme, resolvedTheme, accessibility, communicationModes, speechRate,
    setTheme: wrap(setTheme), setAccessibility: wrap(setAccessibility),
    setCommunicationModes: wrap(setCommunicationModes), setSpeechRate: wrap(setSpeechRate),
    forgetPreferences,
  }), [theme, resolvedTheme, accessibility, communicationModes, speechRate, forgetPreferences]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error("usePreferences debe usarse dentro de PreferencesProvider");
  return ctx;
}
