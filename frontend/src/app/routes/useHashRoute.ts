import { useCallback, useEffect, useState } from "react";
import type { RouteId } from "@/types";
import { hashToRoute, routeToHash } from "./routes";

function current(): RouteId {
  // Una ruta desconocida lleva a Inicio en lugar de mostrar una pantalla vacía.
  return hashToRoute(window.location.hash) ?? "home";
}

export function useHashRoute(): [RouteId, (route: RouteId) => void] {
  const [route, setRoute] = useState<RouteId>(current);
  useEffect(() => {
    const onChange = () => setRoute(current());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  const navigate = useCallback((next: RouteId) => {
    const hash = routeToHash(next);
    if (window.location.hash !== hash) window.location.hash = hash;
    else setRoute(next);
  }, []);
  return [route, navigate];
}
