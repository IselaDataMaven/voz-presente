import type { LsmResource } from "./types";

const SAFE_URL = /^(\/(?!\/)|https:\/\/)/;

/**
 * Un recurso solo se considera DISPONIBLE si cumple todo lo siguiente:
 *  - validación "validated" con al menos una persona/entidad revisora y fecha;
 *  - fuente y licencia documentadas;
 *  - video (de persona señante real) con ruta segura;
 *  - subtítulos y equivalente escrito.
 * Si falta cualquier elemento, se muestra como NO disponible. Nunca se improvisa contenido.
 */
export function unavailableReasons(r: LsmResource): string[] {
  const reasons: string[] = [];
  if (r.validation.status !== "validated") reasons.push("Sin validación por personas calificadas en LSM");
  else {
    if (r.validation.validatedBy.filter((v) => v.trim()).length === 0) reasons.push("No se indica quién validó el recurso");
    if (!r.validation.validatedAt) reasons.push("No se indica la fecha de validación");
  }
  if (!r.source || !r.source.name.trim() || !r.source.license.trim()) reasons.push("Sin fuente o licencia documentada");
  if (!r.video || !SAFE_URL.test(r.video.src)) reasons.push("Sin video disponible");
  else if (r.video.captions.length === 0 || r.video.captions.some((c) => !SAFE_URL.test(c.src))) reasons.push("Sin subtítulos");
  if (!r.writtenEquivalent.trim()) reasons.push("Sin equivalente escrito");
  return reasons;
}

export function isResourceAvailable(r: LsmResource): boolean {
  return unavailableReasons(r).length === 0;
}
