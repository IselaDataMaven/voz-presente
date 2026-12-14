
/**
 * Gestos UNIVERSALES.
 * No representan ni traducen Lengua de Señas Mexicana.
 * Se calculan localmente mediante los 21 landmarks de MediaPipe.
 * No se almacenan imágenes.
 */

export interface Pt {
  x: number;
  y: number;
  z?: number;
}

export type UniversalGesture =
  | "thumb_up"
  | "thumb_down"
  | "open_palm";

export const GESTURE_MESSAGES: Record<
  UniversalGesture,
  { label: string; text: string; hint: string }
> = {
  thumb_up: {
    label: "Pulgar arriba",
    text: "Sí",
    hint: "Cierra los cuatro dedos y levanta el pulgar",
  },
  thumb_down: {
    label: "Pulgar abajo",
    text: "No",
    hint: "Cierra los cuatro dedos y baja el pulgar",
  },
  open_palm: {
    label: "Palma abierta",
    text: "Espera, por favor",
    hint: "Extiende los cinco dedos",
  },
};

const WRIST = 0;
const THUMB_CMC = 1;
const THUMB_TIP = 4;
const INDEX_MCP = 5;
const MIDDLE_MCP = 9;

const FINGERS: [number, number][] = [
  [8, 6],   // Índice: punta y PIP
  [12, 10], // Medio
  [16, 14], // Anular
  [20, 18], // Meñique
];

export function classifyHand(
  lm: readonly Pt[],
  aspect = 4 / 3,
): UniversalGesture | null {
  if (lm.length < 21) return null;

  const d = (a: Pt, b: Pt) =>
    Math.hypot(
      (a.x - b.x) * aspect,
      a.y - b.y,
    );

  const wrist = lm[WRIST];
  const size = d(wrist, lm[MIDDLE_MCP]);

  if (size < 0.02) return null;

  // Evaluar la extensión de los cuatro dedos.
  const fingerRatios = FINGERS.map(([tip, pip]) => {
    return (
      d(lm[tip], wrist) /
      Math.max(d(lm[pip], wrist), 0.0001)
    );
  });

  const allExtended = fingerRatios.every(
    (ratio) => ratio > 1.12,
  );

  const allFolded = fingerRatios.every(
    (ratio) => ratio < 1.12,
  );

  // Palma abierta: cuatro dedos extendidos.
  if (allExtended) {
    return "open_palm";
  }

  // Para los gestos del pulgar, los otros cuatro
  // dedos deben estar doblados.
  if (!allFolded) return null;

  // Eje longitudinal del pulgar: CMC -> TIP.
  const thumbBase = lm[THUMB_CMC];
  const thumbTip = lm[THUMB_TIP];

  const thumbLength = d(thumbBase, thumbTip) / size;

  // El pulgar debe estar extendido.
  if (thumbLength < 0.55) return null;

  // Vector del pulgar respecto a su base.
  // Y positivo significa movimiento hacia abajo.
  const vertical =
    (thumbBase.y - thumbTip.y) / size;

  // Comprobar que el pulgar no esté simplemente
  // pegado a la palma.
  const separation =
    d(thumbTip, lm[INDEX_MCP]) / size;

  if (separation < 0.25) return null;

  // Dirección vertical con tolerancia.
  if (vertical > 0.30) {
    return "thumb_up";
  }

  if (vertical < -0.30) {
    return "thumb_down";
  }

  return null;
}

/**
 * Evita propuestas por movimientos momentáneos.
 */
export function createStabilizer(
  frames = 8,
  releaseFrames = 5,
) {
  let current: UniversalGesture | null = null;
  let count = 0;
  let emitted: UniversalGesture | null = null;
  let missing = 0;

  return {
    update(g: UniversalGesture | null): UniversalGesture | null {
      if (g === null) {
        if (++missing >= releaseFrames) {
          emitted = null;
        }

        current = null;
        count = 0;
        return null;
      }

      missing = 0;

      if (g === current) {
        count++;
      } else {
        current = g;
        count = 1;
      }

      if (count >= frames && emitted !== g) {
        emitted = g;
        return g;
      }

      return null;
    },

    reset() {
      current = null;
      count = 0;
      emitted = null;
      missing = 0;
    },
  };
}
