export interface PwaCallbacks {
  /** Primera instalación: los recursos esenciales ya están en caché y la app funciona sin conexión. */
  onOfflineReady: () => void;
  /** Hay una versión nueva esperando. La persona decide cuándo actualizar. */
  onUpdateReady: (apply: () => void) => void;
}

/**
 * Registra el Service Worker solo en producción. La actualización es CONTROLADA: la versión nueva queda en
 * espera hasta que la persona elige actualizar (no se recarga en medio de un mensaje).
 */
export async function registerServiceWorker(cb: PwaCallbacks, swUrl = "/sw.js"): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    const hadController = Boolean(navigator.serviceWorker.controller);
    const reg = await navigator.serviceWorker.register(swUrl, { scope: "/" });

    const trackInstalling = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state !== "installed") return;
        if (navigator.serviceWorker.controller) {
          cb.onUpdateReady(() => worker.postMessage({ type: "SKIP_WAITING" }));
        } else {
          cb.onOfflineReady();
        }
      });
    };

    if (reg.waiting && hadController) cb.onUpdateReady(() => reg.waiting?.postMessage({ type: "SKIP_WAITING" }));
    else if (reg.active && !hadController) cb.onOfflineReady();
    trackInstalling(reg.installing);
    reg.addEventListener("updatefound", () => trackInstalling(reg.installing));

    let reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloading) return; // la primera toma de control no requiere recargar
      reloading = true;
      window.location.reload();
    });
    return reg;
  } catch {
    return null; // sin Service Worker la app sigue funcionando en línea
  }
}
