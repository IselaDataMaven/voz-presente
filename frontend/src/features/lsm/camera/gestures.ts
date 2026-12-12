/**
 * Gestos UNIVERSALES (no son Lengua de Señas Mexicana). Se calculan solo a partir de los 21 puntos de la mano
 * que MediaPipe obtiene en el dispositivo. No se procesa ni guarda ninguna imagen.
 */
export interface Pt { x: number; y: number; z?: number }
export type UniversalGesture = "thumb_up" | "thumb_down" | "open_palm";

export const GESTURE_MESSAGES: Record<UniversalGesture, { label: string; text: string; hint: string }> = {
  thumb_up: { label: "Pulgar arriba", text: "Sí", hint: "Pulgar hacia arriba" },
  thumb_down: { label: "Pulgar abajo", text: "No", hint: "Pulgar hacia abajo" },
  open_palm: { label: "Palma abierta", text: "Espera, por favor", hint: "Mano abierta con la palma al frente" },
};

const W = 0, T_TIP = 4, I_MCP = 5, M_MCP = 9;
const FINGERS: [number, number][] = [[8, 5], [12, 9], [16, 13], [20, 17]]; // [punta, nudillo]

/** `aspect` = ancho/alto del video, para no deformar distancias (las coordenadas vienen normalizadas). */
export function classifyHand(lm: readonly Pt[], aspect = 4 / 3): UniversalGesture | null {
  if (lm.length < 21) return null;
  const d = (a: Pt, b: Pt) => Math.hypot((a.x - b.x) * aspect, a.y - b.y);
  const size = d(lm[W], lm[M_MCP]);
  if (size < 0.02) return null;
  const ratios = FINGERS.map(([tip, mcp]) => d(lm[tip], lm[W]) / Math.max(d(lm[mcp], lm[W]), 1e-6));
  const extended = ratios.map((r) => r > 1.55);
  const folded = ratios.map((r) => r < 1.3);
  const thumbOut = d(lm[T_TIP], lm[I_MCP]) / size;
  const thumbVertical = (lm[I_MCP].y - lm[T_TIP].y) / size; // + = arriba (y crece hacia abajo)

  if (extended.every(Boolean) && thumbOut > 0.7) return "open_palm";
  if (folded.every(Boolean) && thumbOut > 0.7) {
    if (thumbVertical > 0.6) return "thumb_up";
    if (thumbVertical < -0.6) return "thumb_down";
  }
  return null;
}

/** Exige el mismo gesto durante `frames` cuadros seguidos; emite una sola vez hasta que la mano cambie o desaparezca. */
export function createStabilizer(frames = 12, releaseFrames = 6) {
  let current: UniversalGesture | null = null, count = 0, emitted: UniversalGesture | null = null, missing = 0;
  return {
    update(g: UniversalGesture | null): UniversalGesture | null {
      if (g === null) {
        if (++missing >= releaseFrames) { emitted = null; }
        current = null; count = 0;
        return null;
      }
      missing = 0;
      if (g === current) count++; else { current = g; count = 1; }
      if (count >= frames && emitted !== g) { emitted = g; return g; }
      return null;
    },
    reset() { current = null; count = 0; emitted = null; missing = 0; },
  };
}
