import type { ReactNode } from "react";

export type PictogramCategoryId = "needs" | "comfort" | "health" | "answers" | "people";

export interface PictogramDef {
  id: string;
  label: string;
  category: PictogramCategoryId;
  icon: ReactNode;
}

export const PICTOGRAM_CATEGORIES: { id: PictogramCategoryId; label: string }[] = [
  { id: "needs", label: "Necesidades" },
  { id: "comfort", label: "Comodidad" },
  { id: "health", label: "Salud" },
  { id: "answers", label: "Respuestas" },
  { id: "people", label: "Personas" },
];

/**
 * Pictogramas de línea propios de la interfaz. Son apoyos visuales generales; el texto de la etiqueta
 * es siempre la referencia. No se presentan como un sistema AAC validado clínicamente.
 */
export const PICTOGRAMS: PictogramDef[] = [
  { id: "water", label: "Agua", category: "needs", icon: <><path d="M12 3s-5 6-5 10a5 5 0 0 0 10 0c0-4-5-10-5-10Z"/><path d="M10 15c.5 1 1.2 1.5 2.5 1.5"/></> },
  { id: "bath", label: "Baño", category: "needs", icon: <path d="M4 11h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM7 11V6a2 2 0 0 1 4 0"/> },
  { id: "food", label: "Comida", category: "needs", icon: <path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 3.5-3 6s1 3 3 3V21M17 3v9"/> },
  { id: "sleep", label: "Dormir", category: "needs", icon: <path d="M20 15a8 8 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z"/> },

  { id: "cold", label: "Frío", category: "comfort", icon: <path d="M12 2v20M4 7l16 10M4 17 20 7M8 4l4 3 4-3M8 20l4-3 4 3"/> },
  { id: "hot", label: "Calor", category: "comfort", icon: <><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></> },
  { id: "rest", label: "Descansar", category: "comfort", icon: <path d="M4 16V8M4 13h16v5M7 13V9h6a3 3 0 0 1 3 3v1"/> },
  { id: "light", label: "Luz", category: "comfort", icon: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z"/> },

  { id: "pain", label: "Dolor", category: "health", icon: <path d="m13 2-2 8h5l-6 12 2-9H7Z"/> },
  { id: "medicine", label: "Medicamento", category: "health", icon: <><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="m9.5 9.5 5 5"/></> },
  { id: "help", label: "Ayuda", category: "health", icon: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="m5.6 5.6 3.9 3.9M14.5 14.5l3.9 3.9M18.4 5.6l-3.9 3.9M9.5 14.5l-3.9 3.9"/></> },
  { id: "staff", label: "Personal de salud", category: "health", icon: <><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M12 9v8M8 13h8M9 3h6"/></> },

  { id: "yes", label: "Sí", category: "answers", icon: <path d="m5 12 4 4L19 6"/> },
  { id: "no", label: "No", category: "answers", icon: <path d="M6 6l12 12M18 6 6 18"/> },
  { id: "unsure", label: "No lo sé", category: "answers", icon: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3 2.5c-.5.2-.5.9-.5 1.5M12 17h.01"/></> },
  { id: "wait", label: "Espera", category: "answers", icon: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></> },

  { id: "family", label: "Familiar", category: "people", icon: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/></> },
];

/** Construye la frase a partir de las etiquetas seleccionadas, en el orden en que se eligieron. */
export function sentenceFromPictograms(labels: string[]): string {
  return labels.length ? `Necesito comunicar: ${labels.map((l) => l.toLowerCase()).join(", ")}.` : "";
}
