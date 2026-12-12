import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { MessageSource, MessageStatus } from "@/types";

interface SessionContextValue {
  message: string;
  source: MessageSource;
  /** Categoría del mensaje (por ejemplo, "Comunicación durante la atención"), si se conoce. */
  category: string;
  status: MessageStatus;
  presenting: boolean;
  /** Prepara un mensaje (aún no se muestra a nadie). */
  setMessage: (text: string, source: MessageSource, category?: string) => void;
  /**
   * Muestra un mensaje en la vista ampliada y lo marca como "mostrado".
   * Si se pasa `next`, también lo prepara en el mismo paso (evita leer estado desactualizado).
   */
  openPresentation: (next?: { text: string; source: MessageSource; category?: string }) => void;
  closePresentation: () => void;
  /** Borra todo dato de sesión (solo en memoria). */
  clearSession: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Estado de sesión SOLO en memoria. No usa localStorage, sessionStorage, IndexedDB ni caché.
 * Se pierde al recargar o finalizar, por diseño.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [message, setMessageState] = useState("");
  const [source, setSource] = useState<MessageSource>("none");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<MessageStatus>("none");
  const [presenting, setPresenting] = useState(false);

  const setMessage = useCallback((text: string, src: MessageSource, cat = "") => {
    setMessageState(text);
    setSource(text.trim() ? src : "none");
    setCategory(cat);
    setStatus(text.trim() ? "prepared" : "none");
  }, []);

  const openPresentation = useCallback((next?: { text: string; source: MessageSource; category?: string }) => {
    if (next) {
      if (!next.text.trim()) return;
      setMessageState(next.text);
      setSource(next.source);
      setCategory(next.category ?? "");
    } else if (!message.trim()) {
      return;
    }
    setStatus("displayed");
    setPresenting(true);
  }, [message]);

  const closePresentation = useCallback(() => setPresenting(false), []);

  const clearSession = useCallback(() => {
    setMessageState("");
    setSource("none");
    setCategory("");
    setStatus("none");
    setPresenting(false);
  }, []);

  const value = useMemo(
    () => ({ message, source, category, status, presenting, setMessage, openPresentation, closePresentation, clearSession }),
    [message, source, category, status, presenting, setMessage, openPresentation, closePresentation, clearSession],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession debe usarse dentro de SessionProvider");
  return ctx;
}
