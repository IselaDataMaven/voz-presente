import { usePreferences } from "@/app/providers/PreferencesProvider";
import { useSession } from "@/app/providers/SessionProvider";
import { Back } from "@/components/common/Back";
import { Icon } from "@/components/common/Icon";
import { useSpeech } from "@/hooks/useSpeech";
import { SPEECH_RATES } from "@/services/storage/preferencesStorage";
import type { RouteId } from "@/types";

const STATUS: Record<string, string> = {
  playing: "Reproduciendo mensaje",
  paused: "Audio en pausa",
  unavailable: "Audio no disponible",
  idle: "Listo para reproducir",
};

export function AudioScreen({ go }: { go: (r: RouteId) => void }) {
  const { message, setMessage } = useSession();
  const { speechRate, setSpeechRate } = usePreferences();
  const speech = useSpeech(message, speechRate);
  const empty = !message.trim();
  return (
    <main className="page audio-page">
      <Back go={go} to="mine" />
      <div className="title-block">
        <p className="eyebrow">Reproducción de voz</p>
        <h1>Escuchar un mensaje</h1>
        <p>El mensaje siempre se muestra por escrito.</p>
      </div>
      <section className={`audio-player ${speech.state === "playing" ? "playing" : ""}`} aria-label="Reproductor de voz">
        <div className="audio-status">
          <span><Icon name="audio" size={25} /></span>
          <p><small>Estado</small><b role="status" aria-live="polite">{STATUS[speech.state]}</b></p>
        </div>
        <label htmlFor="audio-message">Mensaje escrito</label>
        <textarea id="audio-message" value={message} onChange={(e) => setMessage(e.target.value, "typed")} placeholder="Escribe o selecciona un mensaje…" maxLength={300} />
        <div className="audio-controls">
          <button type="button" className="round-control primary" onClick={speech.toggle} disabled={empty} aria-label={speech.state === "playing" ? "Pausar" : speech.state === "paused" ? "Continuar" : "Reproducir"}>
            <Icon name={speech.state === "playing" ? "pause" : "play"} size={26} />
          </button>
          <button type="button" className="round-control" onClick={speech.stop} disabled={speech.state === "idle" || speech.state === "unavailable"} aria-label="Detener">
            <Icon name="stop" size={23} />
          </button>
          <label>
            Velocidad
            <select value={speechRate} onChange={(e) => setSpeechRate(Number(e.target.value))}>
              {SPEECH_RATES.map((r) => <option key={r} value={r}>{r}×</option>)}
            </select>
          </label>
        </div>
        {speech.state === "unavailable" && (
          <p className="inline-error" role="alert"><Icon name="info" />La reproducción de voz no está disponible aquí. Puedes mostrar el texto en pantalla.</p>
        )}
        {!speech.hasSpanishVoice && (
          <p className="validation-note"><Icon name="info" size={16} />Este dispositivo no tiene una voz en español instalada. El texto sigue disponible.</p>
        )}
      </section>
    </main>
  );
}
