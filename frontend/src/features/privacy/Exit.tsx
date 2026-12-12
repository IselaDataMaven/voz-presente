import { usePreferences } from "@/app/providers/PreferencesProvider";
import { useSession } from "@/app/providers/SessionProvider";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { stopSpeech } from "@/services/speech/speechService";
import type { RouteId } from "@/types";

export function Exit({ go }: { go: (r: RouteId) => void }) {
  const { clearSession } = useSession();
  const { forgetPreferences } = usePreferences();
  const finish = (alsoPreferences: boolean) => {
    stopSpeech();
    clearSession();
    if (alsoPreferences) forgetPreferences();
    go("welcome");
  };
  return (
    <main className="exit-page">
      <div className="exit-icon"><Icon name="reset" size={30} /></div>
      <p className="eyebrow">Finalizar demostración</p>
      <h1>¿Quieres terminar esta sesión?</h1>
      <p>Al finalizar se borrarán el mensaje actual, las selecciones de pictogramas y las zonas corporales elegidas.</p>
      <div className="remain-note">
        <Icon name="settings" />
        <p><b>Tus preferencias pueden permanecer</b><span>El tema y los ajustes de accesibilidad pueden conservarse en este dispositivo para la próxima vez.</span></p>
      </div>
      <div className="exit-actions">
        <Button variant="danger" onClick={() => finish(false)}>Finalizar y borrar mensajes</Button>
        <Button variant="secondary" onClick={() => go("home")}>Seguir usando VOZ PRESENTE</Button>
      </div>
      <button type="button" className="text-link exit-forget" onClick={() => finish(true)}>Finalizar y borrar también mis preferencias</button>
    </main>
  );
}
