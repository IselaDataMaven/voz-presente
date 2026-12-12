/**
 * LSM CAMERA RECOGNITION — CONTRATOS (FASE 2).
 * NOTA: CameraPanel.tsx implementa ya "gestos universales a voz" (pulgar arriba/abajo, palma abierta), que NO es reconocimiento de LSM.
 * El reconocimiento real de LSM sigue pendiente (ver más abajo).
 * (texto original)
 *
 * Este archivo solo define interfaces y reglas puras (excepto stopAllTracks, reutilizado por CameraPanel). Ninguna pantalla
 * del MVP lo importa. Está pensado para integrarse más adelante sin modificar los módulos de comunicación.
 *
 * Principios (ver docs/LSM_ROADMAP.md):
 *  - La cámara se activa solo tras una acción explícita y el permiso del navegador.
 *  - Procesamiento local; nada de video ni fotogramas a AWS ni a Bedrock.
 *  - El resultado es una PROPUESTA: la persona confirma, corrige o descarta antes de que sea un mensaje.
 *  - Si no se reconoce una seña, se dice. Nunca se inventa una traducción.
 *  - Reconocer letras o gestos aislados no equivale a traducir LSM.
 */

/** Interruptor de funcionalidad. Debe seguir en `false` hasta cumplir todos los criterios de LSM_ROADMAP.md. */
export const LSM_CAMERA_FEATURE = { enabled: false } as const;

export type CameraPermissionState = "not-requested" | "explained" | "granted" | "denied" | "unavailable";

/** Consentimiento explícito; solo se crea después de explicar para qué se usará la cámara. */
export interface CameraConsent {
  purposeExplained: true;
  acceptedAtIso: string;
}

export interface CameraPermissionService {
  isSupported(): boolean;
  /** Solo puede llamarse con un consentimiento explícito previo. */
  requestAfterConsent(consent: CameraConsent): Promise<CameraPermissionState>;
}

export interface MinimalTrack { stop(): void }
export interface MinimalStream { getTracks(): MinimalTrack[] }

export interface CameraStreamController {
  readonly active: boolean;
  start(consent: CameraConsent): Promise<MinimalStream>;
  /** Debe detener TODOS los MediaStreamTracks y limpiar buffers temporales. */
  stopAll(): void;
}

export interface LandmarkSet {
  /** Puntos de referencia normalizados (manos/cuerpo/rostro) calculados localmente. No es una imagen. */
  points: ReadonlyArray<{ x: number; y: number; z?: number }>;
  timestampMs: number;
}

export interface FrameProcessingService {
  /** Procesa un fotograma EN EL DISPOSITIVO y devuelve solo puntos de referencia. No conserva el fotograma. */
  process(frame: unknown): Promise<LandmarkSet | null>;
  dispose(): void;
}

export type RecognitionScope = "manual-alphabet" | "limited-vocabulary";

export type LSMRecognitionResult =
  | { status: "recognized"; proposal: string; scope: RecognitionScope; confidence?: number; confidenceCalibrated: boolean }
  | { status: "not-recognized"; scope: RecognitionScope };

export interface LSMRecognitionService {
  readonly scope: RecognitionScope;
  recognize(landmarks: LandmarkSet): Promise<LSMRecognitionResult>;
}

/** Decisión de la persona sobre una propuesta de reconocimiento. */
export type LSMUserConfirmation =
  | { decision: "confirmed" }
  | { decision: "corrected"; text: string }
  | { decision: "discarded" };

/**
 * Única vía para convertir un reconocimiento en un mensaje compartible.
 * Devuelve `null` salvo que la persona lo haya confirmado o corregido explícitamente.
 */
export function toShareableMessage(result: LSMRecognitionResult, confirmation: LSMUserConfirmation | null): string | null {
  if (!confirmation || confirmation.decision === "discarded") return null;
  if (confirmation.decision === "corrected") {
    const text = confirmation.text.trim();
    return text ? text : null;
  }
  return result.status === "recognized" && result.proposal.trim() ? result.proposal.trim() : null;
}

/** Detiene todas las pistas de un flujo. Se usa al apagar la cámara (botón visible) y al desmontar. */
export function stopAllTracks(stream: MinimalStream | null | undefined): number {
  const tracks = stream?.getTracks() ?? [];
  tracks.forEach((t) => t.stop());
  return tracks.length;
}
