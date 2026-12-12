import { useState } from "react";
import { Back } from "@/components/common/Back";
import { Icon } from "@/components/common/Icon";
import type { RouteId } from "@/types";
import { isResourceAvailable, unavailableReasons } from "./availability";
import { LSM_CATALOG } from "./catalog";
import { CameraPanel } from "./camera/CameraPanel";
import { LsmVideoPlayer } from "./LsmVideoPlayer";
import type { LsmCatalog } from "./types";

export function LsmPage({ go, catalog = LSM_CATALOG }: { go: (r: RouteId) => void; catalog?: LsmCatalog }) {
  const [category, setCategory] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const resources = catalog.resources.filter((r) => category === "all" || r.category === category);
  const selected = catalog.resources.find((r) => r.id === selectedId) ?? null;
  const availableCount = catalog.resources.filter(isResourceAvailable).length;

  return (
    <main className="page">
      <Back go={go} to="mine" />
      <div className="title-block">
        <p className="eyebrow">Recursos de comunicación</p>
        <h1>Lengua de Señas Mexicana</h1>
        <p>Área preparada para alojar recursos revisados por personas calificadas en LSM.</p>
      </div>
      <CameraPanel />
      <div className="lsm-layout">
        <LsmVideoPlayer resource={selected} />
        <aside className="lsm-copy" aria-labelledby="lsm-about">
          <p className="eyebrow">Contenido responsable</p>
          <h2 id="lsm-about">Acerca de estos recursos</h2>
          <p>Los videos de LSM deben ser validados por profesionales calificados y, preferentemente, por integrantes de la comunidad Sorda.</p>
          <div><Icon name="check" /><span><b>Equivalente escrito</b><small>Se mostrará junto a cada video.</small></span></div>
          <div><Icon name="check" /><span><b>Controles accesibles</b><small>Reproducción, pausa y subtítulos.</small></span></div>
          <div><Icon name="close" /><span><b>Sin traducción automática</b><small>No presentamos español escrito como LSM.</small></span></div>
        </aside>
      </div>

      <section className="lsm-catalog" aria-labelledby="catalog-title">
        <div className="lsm-catalog-head">
          <div>
            <p className="eyebrow">Catálogo</p>
            <h2 id="catalog-title">Recursos por categoría</h2>
          </div>
          <p className="lsm-count" role="status">
            {availableCount === 0 ? "Aún no hay recursos con video validado." : `${availableCount} recurso(s) con video validado.`}
          </p>
        </div>
        <p className="lsm-note">
          Las expresiones sin video validado son vocabulario previsto para grabar y revisar con personas señantes. No se muestran señas ni traducciones hasta que exista material autorizado y validado.
        </p>
        <div className="category-tabs" role="group" aria-label="Filtrar recursos por categoría">
          {[{ id: "all", label: "Todas" }, ...catalog.categories].map((c) => (
            <button type="button" key={c.id} aria-pressed={category === c.id} className={category === c.id ? "active" : ""} onClick={() => setCategory(c.id)}>{c.label}</button>
          ))}
        </div>
        <ul className="lsm-list">
          {resources.map((r) => {
            const ok = isResourceAvailable(r);
            const reasons = unavailableReasons(r);
            return (
              <li key={r.id} className={ok ? "available" : "unavailable"}>
                <div>
                  <b>{r.title}</b>
                  <small>{r.description}</small>
                  {!ok && <small className="reason">{reasons.join(" · ")}</small>}
                </div>
                <span className={`lsm-badge ${ok ? "ok" : "off"}`}>
                  <Icon name={ok ? "check" : "close"} size={14} />{ok ? "Disponible" : "No disponible"}
                </span>
                <button type="button" className="lsm-open" disabled={!ok} aria-pressed={selectedId === r.id} onClick={() => setSelectedId(r.id)} aria-label={ok ? `Ver video: ${r.title}` : `${r.title}: recurso no disponible`}>
                  {ok ? "Ver video" : "Sin video"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
