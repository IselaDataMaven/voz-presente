import { Back } from "@/components/common/Back";
import { Icon } from "@/components/common/Icon";
import type { RouteId } from "@/types";

const ITEMS = [
  "No utilizamos identificación biométrica ni reconocimiento facial.",
  "No creamos huellas de voz.",
  "No almacenamos grabaciones de cámara o micrófono.",
  "No solicitamos información médica innecesaria.",
  "No compartimos información automáticamente con familiares u hospitales.",
  "Las funciones esenciales están diseñadas para operar localmente.",
];

export function Privacy({ go }: { go: (r: RouteId) => void }) {
  return (
    <main className="page privacy-page">
      <Back go={go} />
      <div className="title-block">
        <p className="eyebrow">Privacidad e información</p>
        <h1>Tu comunicación te pertenece</h1>
        <p>Explicamos con claridad qué hace y qué no hace esta demostración.</p>
      </div>
      <section className="privacy-hero" aria-labelledby="privacy-hero-title">
        <Icon name="privacy" size={31} />
        <div>
          <h2 id="privacy-hero-title">Privacidad desde el diseño</h2>
          <p>VOZ PRESENTE prioriza la comunicación local y evita recopilar información que no necesita.</p>
        </div>
      </section>
      <ul className="privacy-list">
        {ITEMS.map((i) => <li key={i}><span aria-hidden="true"><Icon name="check" size={16} /></span><p>{i}</p></li>)}
      </ul>
      <section className="important-info" aria-labelledby="important-title">
        <h2 id="important-title">Importante</h2>
        <div><Icon name="info" /><p><b>No es un sistema de emergencias</b><span>VOZ PRESENTE no envía alertas ni sustituye a los servicios de emergencia. En una emergencia, llama al número de emergencias de tu región (911 en México).</span></p></div>
        <div><Icon name="medical" /><p><b>No es un dispositivo médico</b><span>No diagnostica, interpreta síntomas ni reemplaza a profesionales de salud o intérpretes.</span></p></div>
      </section>
      <section className="important-info" aria-labelledby="stored-title">
        <h2 id="stored-title">Qué se guarda en este dispositivo</h2>
        <div><Icon name="settings" /><p><b>Solo tus preferencias de accesibilidad</b><span>Tema, tamaño de texto y ajustes. Puedes borrarlas desde Accesibilidad y apariencia.</span></p></div>
        <div><Icon name="message" /><p><b>Los mensajes no se guardan</b><span>Los mensajes, pictogramas y zonas del cuerpo seleccionadas solo existen en la memoria de esta sesión y se borran al finalizar o recargar.</span></p></div>
        <div><Icon name="sparkle" /><p><b>Simplificación de texto (opcional)</b><span>Si un servicio está configurado, solo se envía texto que escribiste tú, después de que aceptes cada vez. Requiere Internet y nunca es obligatoria.</span></p></div>
      </section>
    </main>
  );
}
