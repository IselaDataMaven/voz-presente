import type { RouteId } from "@/types";

export interface RouteDef {
  path: string;
  title: string;
}

/** Tabla única de rutas. Se usa navegación por hash para que el alojamiento estático no requiera reglas de reescritura. */
export const ROUTES: Record<RouteId, RouteDef> = {
  welcome: { path: "/", title: "Bienvenida" },
  preferences: { path: "/preferencias", title: "Preferencias de comunicación" },
  home: { path: "/inicio", title: "Inicio" },
  mine: { path: "/mi-comunicacion", title: "Mi comunicación" },
  library: { path: "/mensajes-rapidos", title: "Mensajes rápidos" },
  composer: { path: "/escribir", title: "Escribir un mensaje" },
  audio: { path: "/audio", title: "Escuchar un mensaje" },
  pictograms: { path: "/pictogramas", title: "Pictogramas" },
  body: { path: "/dolor-o-molestia", title: "Dolor o molestia" },
  hospital: { path: "/estoy-recibiendo-atencion", title: "Estoy recibiendo atención" },
  reception: { path: "/recepcion-demostracion", title: "Recepción (demostración local)" },
  captions: { path: "/subtitulos-en-vivo", title: "Subtítulos en vivo" },
  lsm: { path: "/lengua-de-senas-mexicana", title: "Lengua de Señas Mexicana" },
  settings: { path: "/accesibilidad", title: "Accesibilidad y apariencia" },
  privacy: { path: "/privacidad", title: "Privacidad e información" },
  exit: { path: "/finalizar", title: "Finalizar" },
};

export const ROUTE_IDS = Object.keys(ROUTES) as RouteId[];

export function routeToHash(id: RouteId): string {
  return `#${ROUTES[id].path}`;
}

/** Devuelve la ruta para un hash. Hash vacío = bienvenida. Desconocido = null. */
export function hashToRoute(hash: string): RouteId | null {
  const path = hash.replace(/^#/, "").split("?")[0] || "/";
  const normalized = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return ROUTE_IDS.find((id) => ROUTES[id].path === normalized) ?? null;
}
