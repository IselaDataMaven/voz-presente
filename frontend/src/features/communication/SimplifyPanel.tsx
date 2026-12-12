import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { isApiConfigured, MAX_SIMPLIFY_CHARS, simplifyText, type SimplifyResult } from "@/services/api/simplifyClient";

type Phase = "idle" | "consent" | "loading" | "done";

const ERROR_TEXT: Record<string, string> = {
  empty: "Escribe un mensaje antes de pedir una versión simplificada.",
  "too-long": `El texto supera ${MAX_SIMPLIFY_CHARS} caracteres. Acórtalo para simplificarlo.`,
  "rate-limited": "El servicio recibió demasiadas solicitudes. Intenta de nuevo en un momento.",
  network: "No se pudo conectar con el servicio. Tu mensaje original no cambió.",
  server: "El servicio no pudo proponer una versión. Tu mensaje original no cambió.",
};

/**
 * Simplificación OPCIONAL de texto no sensible. Requiere Internet, un servicio configurado y consentimiento
 * explícito en cada uso. La propuesta nunca reemplaza el mensaje sin aprobación de la persona.
 */
export function SimplifyPanel({ text, canSend, onUse }: { text: string; canSend: boolean; onUse: (proposal: string) => void }) {
  const online = useOnlineStatus();
  const configured = isApiConfigured();
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<SimplifyResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  // Si el texto cambia, cualquier propuesta anterior deja de corresponder al mensaje.
  useEffect(() => { setPhase("idle"); setResult(null); abortRef.current?.abort(); }, [text]);

  const unavailableReason = !configured
    ? "No disponible en esta demostración: no hay un servicio configurado. Todo lo demás funciona sin él."
    : !online
      ? "Sin conexión. Esta función requiere Internet; el resto de la aplicación sigue disponible."
      : !canSend
        ? "Solo puede usarse con texto que escribiste tú. Los mensajes de atención, pictogramas y mapa corporal nunca se envían."
        : !text.trim()
          ? "Escribe un mensaje para poder pedir una versión simplificada."
          : "";

  const send = async () => {
    setPhase("loading");
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      setResult(await simplifyText(text, { signal: controller.signal }));
      setPhase("done");
    } catch {
      /* cancelado al cambiar el texto o salir */
    }
  };

  const reset = () => { setPhase("idle"); setResult(null); };

  return (
    <section className="simplify" aria-labelledby="simplify-title">
      <h2 id="simplify-title"><Icon name="sparkle" size={18} />Simplificar el texto (opcional)</h2>
      {phase === "idle" && (
        <>
          <p className="simplify-note">Propone una versión con palabras más sencillas. Es una ayuda opcional y tú decides si la usas.</p>
          {unavailableReason && <p className="simplify-reason" role="status">{unavailableReason}</p>}
          <Button variant="secondary" icon="sparkle" disabled={Boolean(unavailableReason)} onClick={() => setPhase("consent")}>Pedir versión simplificada</Button>
        </>
      )}
      {phase === "consent" && (
        <div className="simplify-consent" role="group" aria-labelledby="consent-title">
          <h3 id="consent-title">Antes de enviar</h3>
          <ul>
            <li>El texto se enviará por Internet a un servicio de AWS para generar la propuesta.</li>
            <li>No se guarda ni se registra. No lo uses con información médica sensible.</li>
            <li>La propuesta es solo una sugerencia: no se usa hasta que tú la apruebes.</li>
          </ul>
          <div className="simplify-actions">
            <Button onClick={send}>Aceptar y enviar</Button>
            <Button variant="quiet" onClick={reset}>Cancelar</Button>
          </div>
        </div>
      )}
      {phase === "loading" && <p role="status" className="simplify-note">Preparando una propuesta…</p>}
      {phase === "done" && result && (
        <div aria-live="polite">
          {result.status === "ok" ? (
            <div className="simplify-compare">
              <div><small>Texto original</small><p>{result.original}</p></div>
              <div className="proposal"><small>Propuesta simplificada</small><p>{result.proposal}</p></div>
              <div className="simplify-actions">
                <Button icon="check" onClick={() => { onUse(result.proposal); reset(); }}>Usar propuesta</Button>
                <Button variant="quiet" onClick={reset}>Descartar</Button>
              </div>
            </div>
          ) : (
            <div>
              <p className="inline-error"><Icon name="info" />
                {result.status === "unavailable"
                  ? "La simplificación no está disponible en este momento. Tu mensaje original no cambió."
                  : ERROR_TEXT[result.reason] ?? ERROR_TEXT.server}
              </p>
              <Button variant="quiet" onClick={reset}>Cerrar</Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
