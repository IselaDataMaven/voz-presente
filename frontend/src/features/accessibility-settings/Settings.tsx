import { usePreferences } from "@/app/providers/PreferencesProvider";
import { Back } from "@/components/common/Back";
import { Button } from "@/components/common/Button";
import { Icon, type IconName } from "@/components/common/Icon";
import { SPEECH_RATES } from "@/services/storage/preferencesStorage";
import type { AccessibilityPrefs, RouteId, TextSize, Theme } from "@/types";

const THEME_CARDS: [Theme, string, string, IconName][] = [
  ["light", "Claro", "Superficies luminosas y nítidas.", "sun"],
  ["dark", "Oscuro", "Fondo azul profundo y texto suave.", "moon"],
  ["calm", "Baja estimulación", "Menos brillo y contraste moderado.", "eye"],
  ["system", "Seguir sistema", "Usa la preferencia del dispositivo.", "settings"],
];

const TOGGLES: [keyof AccessibilityPrefs, string, string][] = [
  ["contrast", "Contraste alto", "Aumenta la diferencia entre texto, fondo y bordes."],
  ["buttons", "Botones grandes", "Amplía las áreas de interacción."],
  ["simple", "Interfaz simplificada", "Reduce elementos secundarios en las pantallas."],
  ["motion", "Reducir movimiento", "Desactiva transiciones y desplazamientos animados."],
  ["steps", "Guía paso a paso", "Añade indicaciones breves durante las tareas."],
  ["audio", "Reproducción de voz opcional", "Muestra acciones para escuchar mensajes."],
];

const TEXT_OPTIONS: [TextSize, string][] = [["normal", "Normal"], ["large", "Grande"], ["xlarge", "Muy grande"]];

export function Settings({ go }: { go: (r: RouteId) => void }) {
  const { theme, setTheme, accessibility: prefs, setAccessibility, speechRate, setSpeechRate, forgetPreferences } = usePreferences();
  return (
    <main className="page settings-page">
      <Back go={go} />
      <div className="title-block">
        <p className="eyebrow">Personaliza la experiencia</p>
        <h1>Accesibilidad y apariencia</h1>
        <p>Configura la interfaz sin indicar una condición o diagnóstico.</p>
      </div>

      <section className="settings-section" aria-labelledby="s-text">
        <h2 id="s-text">Texto</h2>
        <div className="segmented" role="group" aria-label="Tamaño de texto">
          {TEXT_OPTIONS.map(([id, label], i) => (
            <button type="button" key={id} className={prefs.text === id ? "active" : ""} aria-pressed={prefs.text === id} onClick={() => setAccessibility({ ...prefs, text: id })}>
              <span style={{ fontSize: `${(14 + i * 3) / 16}rem` }} aria-hidden="true">Aa</span>{label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section" aria-labelledby="s-theme">
        <h2 id="s-theme">Tema visual</h2>
        <div className="theme-cards">
          {THEME_CARDS.map(([id, title, desc, icon]) => (
            <button type="button" className={theme === id ? "selected" : ""} aria-pressed={theme === id} onClick={() => setTheme(id)} key={id}>
              <Icon name={icon} />
              <span><b>{title}</b><small>{desc}</small></span>
              <i aria-hidden="true">{theme === id && <Icon name="check" size={15} />}</i>
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section" aria-labelledby="s-inter">
        <h2 id="s-inter">Interacción y contenido</h2>
        <div className="toggle-list">
          {TOGGLES.map(([key, title, desc]) => (
            <label key={key}>
              <span><b>{title}</b><small>{desc}</small></span>
              <input type="checkbox" role="switch" checked={Boolean(prefs[key])} onChange={() => setAccessibility({ ...prefs, [key]: !prefs[key] })} />
              <i aria-hidden="true"><span /></i>
            </label>
          ))}
          <label className="select-row">
            <span><b>Velocidad de la voz</b><small>Se aplica cuando escuchas un mensaje.</small></span>
            <select value={speechRate} onChange={(e) => setSpeechRate(Number(e.target.value))}>
              {SPEECH_RATES.map((r) => <option key={r} value={r}>{r}×</option>)}
            </select>
          </label>
        </div>
      </section>

      <button type="button" className="settings-strip" onClick={() => go("preferences")}>
        <span><Icon name="message" /><b>Mis formas de comunicación</b></span>
        <small>Texto, pictogramas, audio y mensajes rápidos</small>
        <Icon name="chevron" />
      </button>

      <section className="reader-guidance" aria-labelledby="s-reader">
        <Icon name="access" />
        <div>
          <h2 id="s-reader">Navegación con lector de pantalla</h2>
          <p>Las regiones, encabezados, controles y estados tienen etiquetas. Usa los comandos habituales de tu lector para recorrerlos. Con el teclado, Tab avanza, Mayús+Tab retrocede, Enter o Espacio activan y Esc cierra la vista ampliada.</p>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="s-reset">
        <h2 id="s-reset">Datos en este dispositivo</h2>
        <p className="settings-help">Solo se guardan estas preferencias (tema, tamaño de texto y ajustes). Los mensajes nunca se guardan.</p>
        <Button variant="secondary" icon="reset" onClick={forgetPreferences}>Borrar preferencias guardadas</Button>
      </section>
    </main>
  );
}
