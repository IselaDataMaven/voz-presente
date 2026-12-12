import { useState } from "react";
import { useSession } from "@/app/providers/SessionProvider";
import { Back } from "@/components/common/Back";
import { Button } from "@/components/common/Button";
import type { RouteId } from "@/types";
import { buildStatement, HIT_REGION, REGION_GROUPS, REGIONS, screenSideLabels, type BodyView, type HitKey } from "./regions";

const HITS: [HitKey, string][] = [
  ["head", "head-hit"], ["chest", "chest-hit"], ["belly", "belly-hit"],
  ["armScreenLeft", "left-arm-hit"], ["armScreenRight", "right-arm-hit"],
  ["legScreenLeft", "left-leg-hit"], ["legScreenRight", "right-leg-hit"],
];

function BodyFigure({ view, selected, select }: { view: BodyView; selected: string; select: (id: string) => void }) {
  const sides = screenSideLabels(view);
  return (
    <div className="body-figure" role="group" aria-label={`Figura humana, vista ${view === "back" ? "posterior" : "frontal"}`}>
      <span className="body-side left" aria-hidden="true">{sides.left}</span>
      <span className="body-side right" aria-hidden="true">{sides.right}</span>
      <div className="figure-shape" aria-hidden="true"><span className="head" /><span className="torso" /><span className="arm left" /><span className="arm right" /><span className="leg left" /><span className="leg right" /></div>
      {HITS.map(([key, cls]) => {
        const id = HIT_REGION[view][key];
        const label = REGIONS[id].label;
        return (
          <button type="button" key={key} className={`hit ${cls} ${selected === id ? "selected" : ""}`} aria-pressed={selected === id} aria-label={label} title={label} onClick={() => select(id)} />
        );
      })}
    </div>
  );
}

export function BodyMap({ go }: { go: (r: RouteId) => void }) {
  const { setMessage, openPresentation } = useSession();
  const [view, setView] = useState<BodyView>("front");
  const [region, setRegion] = useState("");
  const [level, setLevel] = useState(0);
  const statement = region ? buildStatement(region, level) : "";
  const reset = () => { setRegion(""); setLevel(0); };

  return (
    <main className="page">
      <Back go={go} to="mine" />
      <div className="title-block">
        <p className="eyebrow">Dolor o molestia</p>
        <h1>Señala dónde sientes molestia</h1>
        <p>Esta selección comunica tu percepción. No realiza una interpretación médica.</p>
      </div>
      <div className="body-layout">
        <section className="body-card" aria-label="Mapa corporal">
          <div className="view-switch" role="group" aria-label="Vista del cuerpo">
            <button type="button" className={view === "front" ? "active" : ""} aria-pressed={view === "front"} onClick={() => setView("front")}>Vista frontal</button>
            <button type="button" className={view === "back" ? "active" : ""} aria-pressed={view === "back"} onClick={() => setView("back")}>Vista posterior</button>
          </div>
          <BodyFigure view={view} selected={region} select={setRegion} />
          <p className="body-note">Derecha e izquierda se refieren a tu propio cuerpo.</p>
        </section>
        <section className="body-options" aria-label="Detalles de la molestia">
          <div>
            <small>1 · Zona seleccionada</small>
            <h2>{region ? REGIONS[region].label : "Ninguna zona seleccionada"}</h2>
            <p>Toca una zona del cuerpo o elige de la lista.</p>
            <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Zona del cuerpo">
              <option value="">Elegir zona</option>
              {REGION_GROUPS.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.ids.map((id) => <option key={id} value={id}>{REGIONS[id].label}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <small>2 · Intensidad de la molestia</small>
            <h2>¿Qué tan intensa es?</h2>
            <div className="intensity" role="group" aria-label="Intensidad de 1 a 5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" className={level === n ? "selected" : ""} aria-pressed={level === n} onClick={() => setLevel(level === n ? 0 : n)} key={n} aria-label={`Intensidad ${n} de 5`}>{n}</button>
              ))}
            </div>
            <div className="intensity-labels" aria-hidden="true"><span>Leve</span><span>Muy intensa</span></div>
          </div>
          <div className="body-preview">
            <small>Mensaje preparado</small>
            <p aria-live="polite">{statement || "Completa una selección para preparar el mensaje."}</p>
            <div className="body-actions">
              <Button disabled={!statement} icon="eye" onClick={() => { setMessage(statement, "body", "Dolor o molestia (selección manual)"); openPresentation({ text: statement, source: "body", category: "Dolor o molestia (selección manual)" }); }}>Mostrar mensaje</Button>
              {(region || level > 0) && <Button variant="quiet" onClick={reset}>Editar selección</Button>}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
