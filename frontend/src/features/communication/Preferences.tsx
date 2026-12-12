import { useState } from "react";
import { usePreferences } from "@/app/providers/PreferencesProvider";
import { Back } from "@/components/common/Back";
import { Button } from "@/components/common/Button";
import { Icon, type IconName } from "@/components/common/Icon";
import type { CommunicationMode, RouteId } from "@/types";

const OPTIONS: [CommunicationMode, string, string, IconName][] = [
  ["text", "Texto", "Prefiero leer y escribir.", "text"],
  ["pictograms", "Pictogramas", "Prefiero apoyos visuales.", "picture"],
  ["audio", "Audio", "Quiero escuchar los mensajes.", "audio"],
  ["quick", "Mensajes rápidos", "Quiero frases listas para usar.", "message"],
];

export function Preferences({ go }: { go: (r: RouteId) => void }) {
  const { communicationModes, setCommunicationModes, accessibility, setAccessibility } = usePreferences();
  const [draft, setDraft] = useState<CommunicationMode[]>(communicationModes);
  const toggle = (id: CommunicationMode) => setDraft(draft.includes(id) ? draft.filter((x) => x !== id) : [...draft, id]);
  const save = () => {
    setCommunicationModes(draft);
    // Elegir "Audio" activa las acciones de voz; no se desactivan si la persona no lo elige.
    if (draft.includes("audio") && !accessibility.audio) setAccessibility({ ...accessibility, audio: true });
    go("home");
  };
  return (
    <main className="page prefs-page">
      <Back go={go} to="welcome" />
      <div className="title-block">
        <p className="eyebrow">Configura tu experiencia</p>
        <h1>¿Cómo prefieres comunicarte?</h1>
        <p>Selecciona todas las opciones que te resulten útiles. Puedes cambiarlas en cualquier momento.</p>
      </div>
      <div className="mode-grid">
        {OPTIONS.map(([id, title, desc, icon]) => {
          const on = draft.includes(id);
          return (
            <button type="button" key={id} className={`mode-card ${on ? "selected" : ""}`} onClick={() => toggle(id)} aria-pressed={on}>
              <span className="mode-icon"><Icon name={icon} size={25} /></span>
              <span><b>{title}</b><small>{desc}</small></span>
              <i aria-hidden="true">{on && <Icon name="check" size={15} />}</i>
            </button>
          );
        })}
      </div>
      <button type="button" className="settings-strip" onClick={() => go("settings")}>
        <span><Icon name="access" /><b>Ajustes de accesibilidad</b></span>
        <small>Tamaño de texto, contraste, botones y más</small>
        <Icon name="chevron" />
      </button>
      <div className="prefs-actions">
        <Button onClick={save}>Guardar y continuar</Button>
        <button type="button" className="text-link" onClick={() => go("home")}>Continuar sin configurar</button>
      </div>
      <p className="muted-note"><Icon name="info" size={16} />No necesitas indicar un diagnóstico para personalizar la interfaz.</p>
    </main>
  );
}
