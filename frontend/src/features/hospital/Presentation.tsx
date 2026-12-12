import { useRef } from "react";
import { usePreferences } from "@/app/providers/PreferencesProvider";
import { useSession } from "@/app/providers/SessionProvider";
import { Brand } from "@/components/common/Brand";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useSpeech } from "@/hooks/useSpeech";
import type { RouteId } from "@/types";

/** Vista ampliada para que otra persona lea el mensaje. No envía nada a nadie. */
export function Presentation({ go }: { go: (r: RouteId) => void }) {
  const { message, closePresentation } = useSession();
  const { accessibility, speechRate } = usePreferences();
  const speech = useSpeech(message, speechRate);
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, closePresentation);

  return (
    <div className="presentation" ref={ref} role="dialog" aria-modal="true" aria-labelledby="presentation-message" tabIndex={-1}>
      <div className="presentation-top">
        <Brand compact />
        <span><i aria-hidden="true" />Mensaje mostrado</span>
        <button type="button" onClick={closePresentation}><Icon name="close" />Cerrar</button>
      </div>
      <div className="presentation-body">
        <p className="eyebrow">Por favor, lea este mensaje</p>
        <h2 id="presentation-message" className="presentation-message">{message}</h2>
      </div>
      <div className="presentation-actions">
        {accessibility.audio && (
          <Button variant="secondary" icon={speech.state === "playing" ? "pause" : "audio"} onClick={speech.toggle}>
            {speech.state === "playing" ? "Pausar audio" : speech.state === "paused" ? "Continuar audio" : "Escuchar mensaje"}
          </Button>
        )}
        <button type="button" onClick={() => { closePresentation(); go("reception"); }}>Ver recepción local de demostración</button>
      </div>
      {speech.state === "unavailable" && <p className="presentation-foot" role="alert">La reproducción de voz no está disponible en este dispositivo. El texto permanece visible.</p>}
      <div className="presentation-foot"><Icon name="info" size={16} />Este mensaje solo se muestra en este dispositivo. No se envió ninguna alerta.</div>
    </div>
  );
}
