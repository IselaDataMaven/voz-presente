import { usePreferences } from "@/app/providers/PreferencesProvider";
import { useSession } from "@/app/providers/SessionProvider";
import { Button } from "@/components/common/Button";
import { Icon, type IconName } from "@/components/common/Icon";
import type { CommunicationMode, RouteId } from "@/types";
import { FREQUENT_MESSAGES } from "./data/messages";

interface Tool { icon: IconName; title: string; desc: string; route: RouteId; mode?: CommunicationMode }

export const TOOLS: Tool[] = [
  { icon: "message", title: "Mensajes rápidos", desc: "Frases listas para comunicar necesidades frecuentes.", route: "library", mode: "quick" },
  { icon: "edit", title: "Escribir un mensaje", desc: "Escribe con tus propias palabras y muéstralo.", route: "composer", mode: "text" },
  { icon: "picture", title: "Pictogramas", desc: "Construye un mensaje con apoyos visuales.", route: "pictograms", mode: "pictograms" },
  { icon: "audio", title: "Escuchar un mensaje", desc: "Reproduce texto en voz alta con controles claros.", route: "audio", mode: "audio" },
  { icon: "body", title: "Dolor o molestia", desc: "Señala una zona y expresa su intensidad.", route: "body" },
  { icon: "settings", title: "Mis preferencias", desc: "Ajusta la interfaz a tus necesidades.", route: "settings" },
  { icon: "video", title: "Recursos de LSM", desc: "Consulta el estado de recursos validados en LSM.", route: "lsm" },
];

/** Las herramientas que coinciden con las formas de comunicación elegidas se muestran primero. El orden relativo se conserva. */
export function orderTools(modes: CommunicationMode[]): Tool[] {
  const preferred = TOOLS.filter((t) => t.mode && modes.includes(t.mode));
  return [...preferred, ...TOOLS.filter((t) => !preferred.includes(t))];
}

export function Mine({ go }: { go: (r: RouteId) => void }) {
  const { communicationModes, accessibility } = usePreferences();
  const { setMessage } = useSession();
  const tools = orderTools(communicationModes).filter((t) => t.route !== "audio" || accessibility.audio);
  return (
    <main className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Mi comunicación</p>
          <h1>¿Cómo quieres comunicarte?</h1>
          <p>Elige una herramienta. Puedes cambiar de opción cuando quieras.</p>
        </div>
        <Button variant="secondary" icon="medical" onClick={() => go("hospital")}>Atención médica</Button>
      </div>
      <div className="tool-grid">
        {tools.map((t) => (
          <button type="button" className="tool-card" key={t.route} onClick={() => go(t.route)}>
            <span><Icon name={t.icon} size={25} /></span>
            <b>{t.title}</b>
            <p>{t.desc}</p>
            <i aria-hidden="true"><Icon name="arrow" /></i>
          </button>
        ))}
      </div>
      {communicationModes.includes("quick") && (
        <section className="recent" aria-labelledby="frequent-title">
          <div><p className="eyebrow">Acceso rápido</p><h2 id="frequent-title">Mensajes frecuentes</h2></div>
          <div>
            {FREQUENT_MESSAGES.map((m) => (
              <button type="button" key={m} onClick={() => { setMessage(m, "library"); go("composer"); }}>
                {m}<Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
