import { useEffect, useRef, useState } from "react";
import { registerServiceWorker } from "@/services/pwa/registerServiceWorker";

export function usePwa() {
  const [offlineReady, setOfflineReady] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const applyRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD) return; // En desarrollo no se registra para evitar cachés obsoletas.
    void registerServiceWorker({
      onOfflineReady: () => setOfflineReady(true),
      onUpdateReady: (apply) => { applyRef.current = apply; setUpdateReady(true); },
    });
  }, []);

  return {
    offlineReady,
    updateReady,
    dismissOfflineReady: () => setOfflineReady(false),
    applyUpdate: () => applyRef.current?.(),
  };
}
