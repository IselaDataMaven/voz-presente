export type RouteId =
  | "welcome" | "preferences" | "home" | "mine" | "library" | "composer" | "audio"
  | "pictograms" | "body" | "hospital" | "reception" | "captions" | "lsm" | "settings" | "privacy" | "exit";

export type Theme = "light" | "dark" | "calm" | "system";
export type ResolvedTheme = "light" | "dark" | "calm";
export type TextSize = "normal" | "large" | "xlarge";

export interface AccessibilityPrefs {
  text: TextSize;
  contrast: boolean;
  buttons: boolean;
  simple: boolean;
  motion: boolean;
  steps: boolean;
  audio: boolean;
}

export type CommunicationMode = "text" | "pictograms" | "audio" | "quick";

/** Únicas preferencias que se guardan en el dispositivo. Nunca incluye mensajes ni datos de sesión. */
export interface StoredPreferences {
  version: 1;
  theme: Theme;
  accessibility: AccessibilityPrefs;
  communicationModes: CommunicationMode[];
  speechRate: number;
}

/** Origen del mensaje activo. Solo el texto escrito por la persona puede enviarse a la simplificación opcional. */
export type MessageSource = "none" | "typed" | "library" | "pictograms" | "body" | "hospital";
/** Estados diferenciados de un mensaje: preparado y mostrado. La "recepción local" se deriva de "displayed". */
export type MessageStatus = "none" | "prepared" | "displayed";
