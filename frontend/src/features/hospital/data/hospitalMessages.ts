export interface HospitalMessage {
  id: string;
  text: string;
  /** Categoría descriptiva que se muestra en la vista de recepción de demostración. No es una clasificación clínica. */
  category: string;
}

/** Mensaje destacado de la interfaz. */
export const HELP_MESSAGE: HospitalMessage = { id: "ayuda", text: "Necesito ayuda.", category: "Solicitud de ayuda" };

/** Mensajes principales, en el orden aprobado en el diseño. */
export const HOSPITAL_PRIMARY: HospitalMessage[] = [
  { id: "no-hablar", text: "No puedo hablar en este momento.", category: "Dificultad para comunicarse" },
  { id: "tiempo", text: "Necesito tiempo para responder.", category: "Solicitud de tiempo para responder" },
  { id: "si-no", text: "Por favor, haga preguntas de sí o no.", category: "Forma de comunicación preferida" },
  { id: "explicar", text: "Necesito explicar algo.", category: "Quiero comunicar algo" },
  { id: "no-entiendo", text: "No entiendo.", category: "Solicitud de explicación" },
  { id: "privado", text: "Quiero hablar en privado.", category: "Solicitud de privacidad" },
  { id: "familiar", text: "Por favor, contacte a mi familiar.", category: "Solicitud de contacto con familiar" },
];

/** Respuestas breves. */
export const HOSPITAL_ANSWERS: HospitalMessage[] = [
  { id: "si", text: "Sí.", category: "Respuesta" },
  { id: "no", text: "No.", category: "Respuesta" },
  { id: "no-se", text: "No lo sé.", category: "Respuesta" },
  { id: "espera", text: "Espera.", category: "Respuesta" },
];

/** Mensajes adicionales (sección plegada por defecto para mantener la pantalla simple). */
export const HOSPITAL_MORE: HospitalMessage[] = [
  { id: "escucho", text: "Puedo escuchar, pero me cuesta responder.", category: "Forma de comunicación preferida" },
  { id: "repetir", text: "Necesito que me expliquen nuevamente.", category: "Solicitud de explicación" },
  { id: "dificultad", text: "Tengo dificultad para comunicarme.", category: "Dificultad para comunicarse" },
  { id: "atencion", text: "Necesito atención médica.", category: "Solicitud de ayuda" },
  { id: "importante", text: "Quiero comunicar algo importante.", category: "Quiero comunicar algo" },
  { id: "autonomia", text: "No quiero que respondan por mí.", category: "Autonomía en la comunicación" },
];

export const ALL_HOSPITAL_MESSAGES: HospitalMessage[] = [HELP_MESSAGE, ...HOSPITAL_PRIMARY, ...HOSPITAL_ANSWERS, ...HOSPITAL_MORE];
