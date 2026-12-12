import raw from "./catalog.json";
import { isResourceAvailable } from "./availability";
import type { LsmCatalog, LsmResource } from "./types";

/**
 * Catálogo de recursos LSM. Para agregar material validado, ver docs/LSM_ROADMAP.md.
 * Los elementos con validation.status = "pending" son vocabulario PLANEADO para grabar y validar con la
 * comunidad; no contienen señas ni traducciones y se muestran siempre como no disponibles.
 */
export const LSM_CATALOG = raw as unknown as LsmCatalog;

export function availableResources(catalog: LsmCatalog = LSM_CATALOG): LsmResource[] {
  return catalog.resources.filter(isResourceAvailable);
}
