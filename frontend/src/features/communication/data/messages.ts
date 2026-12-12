export type MessageCategoryId = "basic" | "difficulties" | "comfort" | "preferences" | "health" | "yesno";

export interface QuickMessage {
  id: string;
  text: string;
  category: MessageCategoryId;
}

export const MESSAGE_CATEGORIES: { id: MessageCategoryId; label: string }[] = [
  { id: "basic", label: "Necesidades básicas" },
  { id: "difficulties", label: "Dificultades de comunicación" },
  { id: "comfort", label: "Comodidad" },
  { id: "preferences", label: "Preferencias" },
  { id: "health", label: "Atención de salud" },
  { id: "yesno", label: "Sí / No / Duda" },
];

export const QUICK_MESSAGES: QuickMessage[] = [
  { id: "agua", text: "Necesito agua, por favor.", category: "basic" },
  { id: "hambre", text: "Tengo hambre.", category: "basic" },
  { id: "bano", text: "Necesito ir al baño.", category: "basic" },
  { id: "descansar", text: "Quiero descansar.", category: "basic" },

  { id: "no-hablar", text: "No puedo hablar en este momento.", category: "difficulties" },
  { id: "tiempo", text: "Necesito tiempo para responder.", category: "difficulties" },
  { id: "no-entiendo", text: "No entiendo.", category: "difficulties" },
  { id: "despacio", text: "Por favor, repita más despacio.", category: "difficulties" },
  { id: "escuchar-no-responder", text: "Puedo escuchar, pero me cuesta responder.", category: "difficulties" },

  { id: "posicion", text: "Necesito cambiar de posición.", category: "comfort" },
  { id: "frio", text: "Tengo frío.", category: "comfort" },
  { id: "calor", text: "Tengo calor.", category: "comfort" },
  { id: "luz", text: "La luz me molesta.", category: "comfort" },
  { id: "ruido", text: "El ruido me molesta.", category: "comfort" },

  { id: "pref-despacio", text: "Prefiero que me hablen despacio.", category: "preferences" },
  { id: "pref-si-no", text: "Prefiero responder con sí o no.", category: "preferences" },
  { id: "pref-escrito", text: "Prefiero comunicarme por escrito.", category: "preferences" },
  { id: "pref-decido", text: "No quiero que respondan por mí.", category: "preferences" },

  { id: "ayuda", text: "Necesito ayuda.", category: "health" },
  { id: "atencion", text: "Necesito atención médica.", category: "health" },
  { id: "importante", text: "Quiero comunicar algo importante.", category: "health" },
  { id: "privado", text: "Quiero hablar en privado.", category: "health" },
  { id: "familiar", text: "Por favor, contacte a mi familiar.", category: "health" },

  { id: "si", text: "Sí.", category: "yesno" },
  { id: "no", text: "No.", category: "yesno" },
  { id: "no-se", text: "No lo sé.", category: "yesno" },
  { id: "espera", text: "Espera.", category: "yesno" },
];

export const FREQUENT_MESSAGES = ["Necesito tiempo para responder.", "Sí.", "No.", "Necesito ayuda."];

export function messagesByCategory(category: MessageCategoryId | "all"): QuickMessage[] {
  return category === "all" ? QUICK_MESSAGES : QUICK_MESSAGES.filter((m) => m.category === category);
}
