import { Icon } from "@/components/common/Icon";
import type { RouteId } from "@/types";

export function Home({ go }: { go: (r: RouteId) => void }) {
  return (
    <main className="page home-page">
      <div className="title-block">
        <p className="eyebrow">Inicio</p>
        <h1>¿Qué necesitas hacer?</h1>
        <p>Elige una sección. Siempre puedes volver aquí.</p>
      </div>
      <div className="section-choice">
        <button type="button" className="choice-card" onClick={() => go("mine")}>
          <span className="choice-number" aria-hidden="true">01</span>
          <span className="choice-icon"><Icon name="message" size={31} /></span>
          <span><small>Para el día a día</small><b>Mi comunicación</b><em>Expresa necesidades, preferencias y pensamientos con mensajes, texto o pictogramas.</em></span>
          <i>Explorar opciones <Icon name="arrow" /></i>
        </button>
        <button type="button" className="choice-card urgent" onClick={() => go("hospital")}>
          <span className="choice-number" aria-hidden="true">02</span>
          <span className="choice-icon"><Icon name="medical" size={31} /></span>
          <span><small>Acceso rápido</small><b>Estoy recibiendo atención</b><em>Comunícate de forma inmediata durante una interacción de salud.</em></span>
          <i>Abrir comunicación <Icon name="arrow" /></i>
        </button>
      </div>
      <div className="home-local">
        <Icon name="privacy" />
        <p><b>Funciona de forma local</b><span>Los mensajes esenciales no necesitan cámara, micrófono ni conexión a Internet.</span></p>
        <button type="button" onClick={() => go("privacy")}>Saber más</button>
      </div>
    </main>
  );
}
