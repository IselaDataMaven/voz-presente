export type BodyView = "front" | "back";
/** Posiciones en pantalla (lo que ve quien mira la figura). */
export type HitKey = "head" | "chest" | "belly" | "armScreenLeft" | "armScreenRight" | "legScreenLeft" | "legScreenRight";

export interface BodyRegion {
  id: string;
  /** Etiqueta para botones y lista. */
  label: string;
  /** Frase con artículo, usada en el mensaje comunicado. */
  phrase: string;
}

export const REGIONS: Record<string, BodyRegion> = {
  head: { id: "head", label: "Cabeza", phrase: "la cabeza" },
  "head-back": { id: "head-back", label: "Parte posterior de la cabeza", phrase: "la parte posterior de la cabeza" },
  chest: { id: "chest", label: "Pecho", phrase: "el pecho" },
  abdomen: { id: "abdomen", label: "Abdomen", phrase: "el abdomen" },
  "upper-back": { id: "upper-back", label: "Espalda alta", phrase: "la espalda alta" },
  "lower-back": { id: "lower-back", label: "Espalda baja", phrase: "la espalda baja" },
  "arm-right": { id: "arm-right", label: "Brazo derecho", phrase: "el brazo derecho" },
  "arm-left": { id: "arm-left", label: "Brazo izquierdo", phrase: "el brazo izquierdo" },
  "leg-right": { id: "leg-right", label: "Pierna derecha", phrase: "la pierna derecha" },
  "leg-left": { id: "leg-left", label: "Pierna izquierda", phrase: "la pierna izquierda" },
};

/**
 * Lateralidad: "derecho/izquierdo" siempre se refiere al cuerpo DE LA PERSONA, no al de quien mira.
 * En la vista frontal, el lado izquierdo de la pantalla es el lado derecho de la persona.
 * En la vista posterior ocurre lo contrario. Un error aquí comunicaría el lado equivocado.
 */
export const HIT_REGION: Record<BodyView, Record<HitKey, string>> = {
  front: {
    head: "head", chest: "chest", belly: "abdomen",
    armScreenLeft: "arm-right", armScreenRight: "arm-left",
    legScreenLeft: "leg-right", legScreenRight: "leg-left",
  },
  back: {
    head: "head-back", chest: "upper-back", belly: "lower-back",
    armScreenLeft: "arm-left", armScreenRight: "arm-right",
    legScreenLeft: "leg-left", legScreenRight: "leg-right",
  },
};

export const REGION_GROUPS: { label: string; ids: string[] }[] = [
  { label: "Ambas vistas", ids: ["arm-right", "arm-left", "leg-right", "leg-left"] },
  { label: "Vista frontal", ids: ["head", "chest", "abdomen"] },
  { label: "Vista posterior", ids: ["head-back", "upper-back", "lower-back"] },
];

export function buildStatement(regionId: string, level: number): string {
  const region = REGIONS[regionId];
  if (!region) return "";
  return `Tengo una molestia en ${region.phrase}${level ? `, con intensidad ${level} de 5` : ""}.`;
}

export function screenSideLabels(view: BodyView): { left: string; right: string } {
  return view === "front" ? { left: "Tu derecha", right: "Tu izquierda" } : { left: "Tu izquierda", right: "Tu derecha" };
}
