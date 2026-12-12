import { useState } from "react";
import { useSession } from "@/app/providers/SessionProvider";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import type { RouteId } from "@/types";
import { HELP_MESSAGE, HOSPITAL_ANSWERS, HOSPITAL_MORE, HOSPITAL_PRIMARY, type HospitalMessage } from "./data/hospitalMessages";

function MessageButton({ m, selected, onSelect }: { m: HospitalMessage; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" className={selected ? "selected" : ""} aria-pressed={selected} onClick={onSelect}>
      <span>{m.text}</span>
      {selected ? <Icon name="check" size={20} /> : <Icon name="chevron" size={18} />}
    </button>
  );
}

export function Hospital({ go }: { go: (r: RouteId) => void }) {
  const { openPresentation } = useSession();
  const [selected, setSelected] = useState<HospitalMessage | null>(null);
  const helpSelected = selected?.id === HELP_MESSAGE.id;
  const show = () => selected && openPresentation({ text: selected.text, source: "hospital", category: selected.category });

  return (
    <main className="hospital-page">
      <div className="hospital-top">
        <div>
          <p className="eyebrow">Comunicación durante la atención</p>
          <h1>¿Qué necesitas comunicar?</h1>
          <p>Selecciona un mensaje. Después podrás mostrarlo en pantalla completa.</p>
        </div>
        <button type="button" className="exit-hospital" onClick={() => go("home")}><Icon name="close" />Salir de esta sección</button>
      </div>

      <button type="button" className="help-message" onClick={() => go("captions")}>
        <span><Icon name="eye" size={28} /></span>
        <b>Subtítulos en vivo</b>
        <small>Ver como texto lo que dice el personal de salud</small>
      </button>

      <button type="button" className={`help-message ${helpSelected ? "selected" : ""}`} aria-pressed={helpSelected} onClick={() => setSelected(HELP_MESSAGE)}>
        <span><Icon name="help" size={28} /></span>
        <b>Necesito ayuda</b>
        <small>Comunicar esta necesidad en pantalla</small>
        {helpSelected && <Icon name="check" />}
      </button>

      <div className="hospital-grid">
        {HOSPITAL_PRIMARY.map((m) => <MessageButton key={m.id} m={m} selected={selected?.id === m.id} onSelect={() => setSelected(m)} />)}
      </div>

      <section aria-labelledby="answers-title" className="hospital-block">
        <h2 id="answers-title" className="hospital-subhead">Respuestas rápidas</h2>
        <div className="hospital-grid answers">
          {HOSPITAL_ANSWERS.map((m) => <MessageButton key={m.id} m={m} selected={selected?.id === m.id} onSelect={() => setSelected(m)} />)}
        </div>
      </section>

      <details className="hospital-more">
        <summary>Más mensajes</summary>
        <div className="hospital-grid">
          {HOSPITAL_MORE.map((m) => <MessageButton key={m.id} m={m} selected={selected?.id === m.id} onSelect={() => setSelected(m)} />)}
        </div>
      </details>

      <div className="hospital-action">
        <div aria-live="polite">
          <small>Mensaje preparado</small>
          <p>{selected?.text ?? "Selecciona un mensaje para continuar."}</p>
        </div>
        <Button disabled={!selected} icon="eye" onClick={show}>Mostrar en pantalla completa</Button>
      </div>

      <div className="local-warning">
        <Icon name="info" />
        <p><b>Este mensaje solo se muestra en este dispositivo.</b><span>No se ha enviado una alerta ni una notificación a personal médico, familiares o servicios de emergencia.</span></p>
        <button type="button" onClick={() => go("reception")}>Ver demostración de recepción local</button>
      </div>
    </main>
  );
}
