import { useEffect, useState } from "react";
import { usePreferences } from "@/app/providers/PreferencesProvider";
import { useSession } from "@/app/providers/SessionProvider";
import { Back } from "@/components/common/Back";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { useSpeech } from "@/hooks/useSpeech";
import type { RouteId } from "@/types";
import { SimplifyPanel } from "./SimplifyPanel";

export function Composer({ go }: { go: (r: RouteId) => void }) {
  const { message, source, setMessage, openPresentation } = useSession();
  const { accessibility, speechRate } = usePreferences();
  const speech = useSpeech(message, speechRate);
  const [copied, setCopied] = useState(false);
  const canCopy = typeof navigator !== "undefined" && Boolean(navigator.clipboard?.writeText);

  useEffect(() => setCopied(false), [message]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const empty = !message.trim();

  return (
    <main className="page composer-page">
      <Back go={go} to="mine" />
      <div className="title-block">
        <p className="eyebrow">Mensaje personalizado</p>
        <h1>Escribe tu mensaje</h1>
        <p>El texto siempre permanecerá visible, uses o no el audio.</p>
      </div>
      <div className="composer-layout">
        <div className="composer-main">
          <section className="composer-box">
            <label htmlFor="message">Tu mensaje</label>
            <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value, "typed")} placeholder="Escribe aquí lo que quieres comunicar…" maxLength={300} aria-describedby="message-count" />
            <span className="count" id="message-count">{message.length} / 300</span>
            <div className="composer-tools">
              <Button onClick={() => openPresentation()} disabled={empty} icon="eye">Mostrar en grande</Button>
              {accessibility.audio && (
                <Button variant="secondary" onClick={speech.toggle} disabled={empty} icon={speech.state === "playing" ? "pause" : "play"}>
                  {speech.state === "playing" ? "Pausar" : speech.state === "paused" ? "Continuar" : "Escuchar"}
                </Button>
              )}
              {canCopy && (
                <button type="button" className="small-action" onClick={copy} disabled={empty}>
                  <Icon name={copied ? "check" : "copy"} />{copied ? "Copiado" : "Copiar"}
                </button>
              )}
              <button type="button" className="small-action" onClick={() => { speech.stop(); setMessage("", "none"); }} disabled={empty}>
                <Icon name="close" />Limpiar
              </button>
            </div>
            {speech.state === "unavailable" && (
              <p className="inline-error" role="alert"><Icon name="info" />La reproducción de voz no está disponible aquí. Puedes mostrar el texto en pantalla.</p>
            )}
            {!speech.hasSpanishVoice && accessibility.audio && (
              <p className="validation-note"><Icon name="info" size={16} />Este dispositivo no tiene una voz en español instalada; el audio podría sonar distinto. El texto siempre está disponible.</p>
            )}
          </section>
          <SimplifyPanel text={message} canSend={source === "typed"} onUse={(proposal) => setMessage(proposal, "typed")} />
        </div>
        <aside className="composer-aside">
          <Icon name="privacy" />
          <h2>Este mensaje permanece en tu dispositivo</h2>
          <p>No se envía a hospitales, familiares ni otras personas. Tú decides cuándo mostrarlo.</p>
          <button type="button" onClick={() => go("privacy")}>Cómo protegemos tu privacidad</button>
        </aside>
      </div>
    </main>
  );
}
