import { usePreferences } from "@/app/providers/PreferencesProvider";
import { Brand } from "@/components/common/Brand";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { ThemePicker } from "@/components/navigation/ThemePicker";
import type { RouteId } from "@/types";

export function Welcome({ go }: { go: (r: RouteId) => void }) {
  const { accessibility } = usePreferences();
  const showHow = () => {
    const el = document.getElementById("how");
    el?.scrollIntoView({ behavior: accessibility.motion ? "auto" : "smooth", block: "start" });
    el?.focus({ preventScroll: true });
  };
  return (
    <main className="welcome">
      <div className="welcome-top"><Brand /><ThemePicker /></div>
      <div className="welcome-grid">
        <section className="welcome-copy" aria-labelledby="welcome-title">
          <p className="eyebrow">Comunicación accesible</p>
          <h1 id="welcome-title">Tu voz no tiene que sonar<br />para ser <em>escuchada.</em></h1>
          <p className="lead">Una herramienta para expresar lo que necesitas, a tu ritmo y de la forma que prefieras.</p>
          <div className="welcome-actions">
            <Button onClick={() => go("preferences")}>Comenzar</Button>
            <button type="button" className="text-link" onClick={showHow}>Conocer cómo funciona</button>
          </div>
          <div className="privacy-brief">
            <Icon name="privacy" size={19} />
            <p><b>Tu comunicación es privada.</b><span>Las funciones esenciales operan localmente. No usamos cámara ni micrófono.</span></p>
          </div>
        </section>
        <aside className="welcome-panel" id="how" tabIndex={-1} aria-labelledby="how-title">
          <p className="panel-index" aria-hidden="true">01 / 03</p>
          <div className="panel-icon"><Icon name="message" size={29} /></div>
          <p className="eyebrow">Expresa lo que necesitas</p>
          <h2 id="how-title">Elige, escribe o muestra un mensaje.</h2>
          <p>VOZ PRESENTE te ofrece diferentes formas de comunicarte sin asumir cómo debes hacerlo.</p>
          <ol>
            <li className="active"><span aria-hidden="true">1</span>Elige cómo comunicarte</li>
            <li><span aria-hidden="true">2</span>Prepara tu mensaje</li>
            <li><span aria-hidden="true">3</span>Muéstralo o escúchalo</li>
          </ol>
        </aside>
      </div>
      <div className="disclaimer"><Icon name="info" size={16} />VOZ PRESENTE no es un dispositivo médico ni un sistema de emergencias.</div>
    </main>
  );
}
