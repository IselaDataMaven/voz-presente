import { useState } from "react";
import { useSession } from "@/app/providers/SessionProvider";
import { Back } from "@/components/common/Back";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import type { RouteId } from "@/types";
import { PICTOGRAMS, PICTOGRAM_CATEGORIES, sentenceFromPictograms, type PictogramCategoryId } from "./pictogramData";

function PictogramSvg({ children }: { children: React.ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>;
}

export function Pictograms({ go }: { go: (r: RouteId) => void }) {
  const { setMessage, openPresentation } = useSession();
  const [category, setCategory] = useState<PictogramCategoryId>("needs");
  const [selected, setSelected] = useState<string[]>([]); // ids, en orden de selección
  const visible = PICTOGRAMS.filter((p) => p.category === category);
  const labels = selected.map((id) => PICTOGRAMS.find((p) => p.id === id)!.label);
  const sentence = sentenceFromPictograms(labels);
  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <main className="page">
      <Back go={go} to="mine" />
      <div className="title-block">
        <p className="eyebrow">Apoyos visuales</p>
        <h1>Comunicación con pictogramas</h1>
        <p>Selecciona una o más opciones. Cada imagen incluye una etiqueta escrita.</p>
      </div>
      <div className="pictogram-categories" role="group" aria-label="Categorías de pictogramas">
        {PICTOGRAM_CATEGORIES.map((c) => (
          <button type="button" key={c.id} aria-pressed={category === c.id} className={category === c.id ? "active" : ""} onClick={() => setCategory(c.id)}>{c.label}</button>
        ))}
      </div>
      <div className="pictogram-grid">
        {visible.map((p) => {
          const on = selected.includes(p.id);
          return (
            <button type="button" key={p.id} className={on ? "selected" : ""} aria-pressed={on} onClick={() => toggle(p.id)}>
              <PictogramSvg>{p.icon}</PictogramSvg>
              <b>{p.label}</b>
              {on && <i aria-hidden="true"><Icon name="check" size={14} /></i>}
            </button>
          );
        })}
      </div>
      <div className="selected-preview">
        <div aria-live="polite">
          <small>Mensaje preparado</small>
          <p>{sentence || "Selecciona un pictograma para preparar un mensaje."}</p>
        </div>
        {selected.length > 0 && <Button variant="quiet" onClick={() => setSelected([])}>Quitar selección</Button>}
        <Button disabled={!sentence} icon="eye" onClick={() => { setMessage(sentence, "pictograms", "Pictogramas"); openPresentation({ text: sentence, source: "pictograms", category: "Pictogramas" }); }}>Mostrar mensaje</Button>
      </div>
      <p className="validation-note"><Icon name="info" size={16} />Los pictogramas son apoyos visuales generales; el texto confirma el significado seleccionado.</p>
    </main>
  );
}
