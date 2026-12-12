import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

interface PwaState {
  offlineReady: boolean;
  updateReady: boolean;
  dismissOfflineReady: () => void;
  applyUpdate: () => void;
}

/** Avisos de conectividad y PWA. Son informativos y no bloquean la comunicación. */
export function StatusNotices({ pwa }: { pwa: PwaState }) {
  const online = useOnlineStatus();
  return (
    <div className="status-notices">
      {!online && (
        <div className="notice offline" role="status">
          <Icon name="offline" size={17} />
          <p><b>Sin conexión.</b> Los mensajes y la navegación principal siguen funcionando. La simplificación de texto no está disponible.</p>
        </div>
      )}
      {pwa.offlineReady && (
        <div className="notice ready" role="status">
          <Icon name="check" size={17} />
          <p><b>Lista para usarse sin conexión.</b> Las funciones esenciales quedaron disponibles en este dispositivo.</p>
          <button type="button" className="notice-close" onClick={pwa.dismissOfflineReady} aria-label="Cerrar aviso"><Icon name="close" size={16} /></button>
        </div>
      )}
      {pwa.updateReady && (
        <div className="notice update" role="status">
          <Icon name="refresh" size={17} />
          <p><b>Hay una versión nueva.</b> Actualiza cuando no estés comunicando un mensaje.</p>
          <Button variant="secondary" onClick={pwa.applyUpdate}>Actualizar ahora</Button>
        </div>
      )}
    </div>
  );
}
