import type { Pt } from "./gestures";

export interface HandTracker {
  /** Devuelve solo puntos de referencia (21 por mano). El fotograma no se conserva. */
  detect(video: HTMLVideoElement, nowMs: number): Pt[][];
  close(): void;
}

const base = () => (import.meta.env.BASE_URL as string) || "/";
export const MODEL_URL = () => `${base()}models/hand_landmarker.task`;
export const WASM_URL = () => `${base()}mediapipe/wasm`;

export async function modelAvailable(fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    const r = await fetchImpl(MODEL_URL(), { method: "HEAD", cache: "no-store" });
    const type = r.headers.get("content-type") ?? "";
    return r.ok && !type.includes("text/html");
  } catch { return false; }
}

/** Carga MediaPipe de forma diferida (no pesa en el resto de la app) y totalmente local. */
export async function createHandTracker(): Promise<HandTracker> {
  const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
  const fileset = await FilesetResolver.forVisionTasks(WASM_URL());
  const landmarker = await HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_URL(), delegate: "GPU" },
    runningMode: "VIDEO",
    numHands: 2,
  }).catch(() =>
    HandLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MODEL_URL(), delegate: "CPU" }, runningMode: "VIDEO", numHands: 2 }),
  );
  return {
    detect: (video, nowMs) => landmarker.detectForVideo(video, nowMs).landmarks.map((h) => h.map((p) => ({ x: p.x, y: p.y, z: p.z }))),
    close: () => landmarker.close(),
  };
}

export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];
