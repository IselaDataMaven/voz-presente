import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import type { RouteId } from "@/types";
import {
  isAwsCaptionConfigured, isBrowserCaptionAvailable, startAwsCaptions, startBrowserCaptions,
  type CaptionSession,
} from "@/services/captions/captionsSession";

type Status = "idle" | "consent" | "connecting" | "listening" | "error";
const ERRORS: Record<string, string> = {
  "mic-denied": "No se pudo usar el micrófono. Revisa el permiso del navegador.",
  service: "El servicio de subtítulos no respondió. Puedes intentar de nuevo.",
  unsupported: "Este navegador no permite subtítulos en vivo.",
  network: "Se perdió la conexión con el servicio de subtítulos.",
};

export function Captions({ go }: { go: (r: RouteId) => void }) {
  const aws = isAwsCaptionConfigured();
  const browser = isBrowserCaptionAvailable();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [lines, setLines] = useState<string[]>([]);
  const [partial, setPartial] = useState("");
  const session = useRef<CaptionSession | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => session.current?.stop(), []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [lines, partial]);

  const stop = () => { session.current?.stop(); session.current = null; setPartial(""); setStatus("idle"); };

  const start = async () => {
    setError(""); setStatus("connecting");
    const handlers = {
      onText: (t: string, p: boolean) => { if (p) setPartial(t); else { setPartial(""); setLines((l) => [...l.slice(-30), t]); } },
      onError: (r: keyof typeof ERRORS) => { setError(ERRORS[r]); setStatus("error"); },
      onEnd: () => setStatus((s) => (s === "error" ? s : "idle")),
    };
    try {
      session.current = aws ? await startAwsCaptions(handlers) : startBrowserCaptions(handlers);
      setStatus("listening");
    } catch { /* el error ya se notificó */ }
  };

  const available = aws || browser;
  return (
    <main className="captions-page">
      <p className="eyebrow">Comunicación durante la atención</p>
      <h1>Subtítulos en vivo</h1>
      <p>Lo que diga el personal de salud aparece aquí como texto grande. Deja el dispositivo frente a quien habla.</p>

      {!available && <p role="alert" className="local-warning">Los subtítulos en vivo no están disponibles en este navegador ni sin conexión al servicio.</p>}

      {status === "consent" && (
        <section aria-labelledby="cap-consent" className="local-warning">
          <h2 id="cap-consent">Antes de activar el micrófono</h2>
          <p>
            {aws
              ? "El audio se envía en tiempo real a Amazon Transcribe solo para convertirlo en texto. VOZ PRESENTE no guarda audio ni texto."
              : "El navegador procesa el audio con su propio servicio de voz para generar el texto. VOZ PRESENTE no guarda audio ni texto."}
          </p>
          <Button icon="check" onClick={start}>Aceptar y activar</Button>{" "}
          <Button icon="close" onClick={() => setStatus("idle")}>Cancelar</Button>
        </section>
      )}

      <div className="hospital-action">
        <div aria-live="polite"><small>Estado</small>
          <p>{status === "listening" ? "Escuchando…" : status === "connecting" ? "Conectando…" : status === "error" ? error : "Micrófono apagado"}</p>
        </div>
        {status === "listening" || status === "connecting"
          ? <Button icon="close" onClick={stop}>Apagar micrófono</Button>
          : <Button disabled={!available} icon="eye" onClick={() => setStatus("consent")}>Activar subtítulos</Button>}
      </div>

      <div ref={logRef} className="caption-log" role="log" aria-live="polite" aria-label="Subtítulos" tabIndex={0}
        style={{ minHeight: "40vh", maxHeight: "55vh", overflowY: "auto", fontSize: "2rem", lineHeight: 1.4, padding: "1rem", border: "2px solid currentColor", borderRadius: 12 }}>
        {lines.length === 0 && !partial && <p style={{ opacity: 0.8 }}>Los subtítulos aparecerán aquí.</p>}
        {lines.map((l, i) => <p key={i}>{l}</p>)}
        {partial && <p style={{ opacity: 0.85 }}>{partial}</p>}
      </div>
      <p style={{ marginTop: "1rem" }}>
        <button type="button" onClick={() => setLines([])}>Borrar subtítulos</button>{" "}
        <button type="button" onClick={() => go("hospital")}>Volver a mensajes</button>
      </p>
    </main>
  );
}
