import { useCallback, useEffect, useRef, useState } from "react";
import { usePreferences } from "@/app/providers/PreferencesProvider";
import { Button } from "@/components/common/Button";
import { speakWithPolly, stopPolly } from "@/services/speech/pollyClient";
import { speak, stopSpeech } from "@/services/speech/speechService";
import { stopAllTracks } from "./contracts";
import { classifyHand, createStabilizer, GESTURE_MESSAGES, type Pt, type UniversalGesture } from "./gestures";
import { createHandTracker, HAND_CONNECTIONS, modelAvailable, type HandTracker } from "./handTracker";

type Status = "off" | "consent" | "starting" | "on" | "error";
const ERR = {
  denied: "No se pudo usar la cámara. Revisa el permiso del navegador e inténtalo de nuevo.",
  unsupported: "Este navegador no permite usar la cámara.",
  nomodel: "El seguimiento de manos no está disponible: falta el archivo del modelo local (public/models/hand_landmarker.task). La cámara funciona sin él.",
  tracker: "No se pudo iniciar el seguimiento de manos en este dispositivo.",
} as const;

export function CameraPanel() {
  const { speechRate } = usePreferences();
  const [status, setStatus] = useState<Status>("off");
  const [error, setError] = useState<string>("");
  const [tracking, setTracking] = useState(true);
  const [hands, setHands] = useState(0);
  const [proposal, setProposal] = useState<UniversalGesture | null>(null);
  const [spoken, setSpoken] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const trackerRef = useRef<HandTracker | null>(null);
  const rafRef = useRef(0);
  const trackingRef = useRef(true);
  const stabilizer = useRef(createStabilizer());
  trackingRef.current = tracking;

  const stopTracker = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    trackerRef.current?.close();
    trackerRef.current = null;
    stabilizer.current.reset();
    setHands(0);
    const c = canvasRef.current;
    c?.getContext?.("2d")?.clearRect(0, 0, c.width, c.height);
  }, []);

  /** Apaga TODO: pistas de la cámara, modelo y bucle de análisis. */
  const stopCamera = useCallback(() => {
    stopTracker();
    stopAllTracks(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setProposal(null);
    setStatus("off");
  }, [stopTracker]);

  useEffect(() => () => { stopTracker(); stopAllTracks(streamRef.current); stopSpeech(); stopPolly(); }, [stopTracker]);

  const draw = (points: Pt[][], video: HTMLVideoElement) => {
    const c = canvasRef.current; const ctx = c?.getContext?.("2d");
    if (!c || !ctx) return;
    c.width = video.videoWidth; c.height = video.videoHeight;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.lineWidth = 3; ctx.strokeStyle = "#00c2a8"; ctx.fillStyle = "#ffffff";
    for (const h of points) {
      for (const [a, b] of HAND_CONNECTIONS) { ctx.beginPath(); ctx.moveTo(h[a].x * c.width, h[a].y * c.height); ctx.lineTo(h[b].x * c.width, h[b].y * c.height); ctx.stroke(); }
      for (const p of h) { ctx.beginPath(); ctx.arc(p.x * c.width, p.y * c.height, 4, 0, Math.PI * 2); ctx.fill(); }
    }
  };

  const startTracking = useCallback(async () => {
    if (trackerRef.current) return;
    if (!(await modelAvailable())) { setError(ERR.nomodel); setTracking(false); return; }
    try {
      trackerRef.current = await createHandTracker();
    } catch { setError(ERR.tracker); setTracking(false); return; }
    setError("");
    let last = -1;
    const loop = () => {
      const v = videoRef.current; const t = trackerRef.current;
      if (!v || !t) return;
      if (v.readyState >= 2 && v.currentTime !== last) {
        last = v.currentTime;
        const pts = t.detect(v, performance.now());
        draw(pts, v);
        setHands((n) => (n === pts.length ? n : pts.length));
        const g = stabilizer.current.update(pts[0] ? classifyHand(pts[0], v.videoWidth / v.videoHeight) : null);
        if (g) { setProposal(g); setSpoken(false); }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  const activate = async () => {
    setError(""); setStatus("starting");
    if (!navigator.mediaDevices?.getUserMedia) { setError(ERR.unsupported); setStatus("error"); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      streamRef.current = stream;
      setStatus("on");
      requestAnimationFrame(async () => {
        const v = videoRef.current;
        if (v) { v.srcObject = stream; try { await v.play(); } catch { /* autoplay bloqueado o sin soporte */ } }
        if (trackingRef.current) await startTracking();
      });
    } catch { setError(ERR.denied); setStatus("error"); }
  };

  const toggleTracking = (on: boolean) => {
    setTracking(on);
    if (on) void startTracking(); else { stopTracker(); setProposal(null); }
  };

  const say = async (text: string) => {
    setSpoken(true);
    stopSpeech(); stopPolly();
    if (await speakWithPolly(text)) return; // voz natural de Amazon Polly
    speak(text, { rate: speechRate, onEnd: () => undefined, onError: () => undefined }); // respaldo local, funciona sin conexión
  };
  const msg = proposal ? GESTURE_MESSAGES[proposal] : null;

  return (
    <section className="camera-panel" aria-labelledby="cam-title" style={{ margin: "1.5rem 0", padding: "1.25rem", border: "2px solid currentColor", borderRadius: 16 }}>
      <p className="eyebrow">Comunicación con cámara</p>
      <h2 id="cam-title">Gestos a voz</h2>
      <p>La cámara detecta tus manos y propone un mensaje que tú decides si se dice en voz alta. <b>Son gestos universales, no Lengua de Señas Mexicana</b>: la app todavía no interpreta LSM.</p>

      {status !== "on" && status !== "starting" && status !== "consent" && (
        <Button icon="eye" onClick={() => setStatus("consent")}>Activar cámara para comunicación LSM</Button>
      )}

      {status === "consent" && (
        <div role="group" aria-labelledby="cam-consent" className="local-warning">
          <h3 id="cam-consent">Tu privacidad</h3>
          <ul>
            <li>El video <b>no se graba, no se guarda y no sale de este dispositivo</b>.</li>
            <li>El análisis de manos ocurre aquí mismo; no se envían imágenes ni puntos de tus manos a ningún servidor.</li>
            <li>No se guardan datos biométricos. Al apagar la cámara, todo se borra.</li>
            <li>Puedes apagarla cuando quieras con el botón "Apagar cámara".</li>
          </ul>
          <Button icon="check" onClick={activate}>Aceptar y activar</Button>{" "}
          <Button icon="close" onClick={() => setStatus("off")}>Cancelar</Button>
        </div>
      )}

      {status === "starting" && <p role="status">Iniciando cámara…</p>}
      {error && <p role="alert" className="local-warning">{error}</p>}

      {status === "on" && (
        <>
          <p role="status"><b>Cámara activa</b> · en este dispositivo, sin grabar</p>
          <div style={{ position: "relative", maxWidth: 640 }}>
            <video ref={videoRef} muted playsInline aria-label="Vista de tu cámara" style={{ width: "100%", borderRadius: 12, transform: "scaleX(-1)", background: "#000" }} />
            <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: "scaleX(-1)", pointerEvents: "none" }} />
          </div>
          <p>
            <label>
              <input type="checkbox" role="switch" checked={tracking} onChange={(e) => toggleTracking(e.target.checked)} /> Seguimiento de manos
            </label>
          </p>
          {tracking && <p aria-live="polite">Manos detectadas: {hands}</p>}
          <div className="hospital-action" aria-live="polite">
            <div>
              <small>Mensaje propuesto</small>
              <p style={{ fontSize: "1.75rem" }}>{msg ? `${msg.text}  (${msg.label})` : "Haz un gesto: pulgar arriba = Sí · pulgar abajo = No · palma abierta = Espera"}</p>
            </div>
            {msg && (<div>
              <Button icon="eye" onClick={() => say(msg.text)}>{spoken ? "Decir de nuevo" : "Decir en voz alta"}</Button>{" "}
              <Button icon="close" onClick={() => setProposal(null)}>Descartar</Button>
            </div>)}
          </div>
          <Button icon="close" onClick={stopCamera}>Apagar cámara</Button>
        </>
      )}
    </section>
  );
}
