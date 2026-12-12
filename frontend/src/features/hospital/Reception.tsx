import { usePreferences } from "@/app/providers/PreferencesProvider";
import { useSession } from "@/app/providers/SessionProvider";
import { Back } from "@/components/common/Back";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import type { CommunicationMode, RouteId } from "@/types";

const MODE_LABEL: Record<CommunicationMode, string> = {
  text: "texto", pictograms: "pictogramas", audio: "audio", quick: "mensajes rápidos",
};

/**
 * Vista de recepción SIMULADA. Solo refleja lo que existe en este dispositivo.
 * No representa ni se conecta a ningún sistema hospitalario real.
 */
export function Reception({ go }: { go: (r: RouteId) => void }) {
  const { message, status, category } = useSession();
  const { communicationModes } = usePreferences();
  const displayed = status === "displayed" && message.trim() !== "";
  const prefs = communicationModes.map((m) => MODE_LABEL[m]);

  const steps: { id: string; title: string; text: string; done: boolean }[] = [
    { id: "prepared", title: "Mensaje preparado", text: "Elegido por la persona.", done: status !== "none" },
    { id: "displayed", title: "Mensaje mostrado", text: "Visible en pantalla ampliada.", done: displayed },
    { id: "received", title: "Recepción local", text: "Solo representa esta vista.", done: displayed },
  ];

  return (
    <main className="page reception-page">
      <Back go={go} to="hospital" />
      <div className="simulation-banner" role="note"><Icon name="info" /><b>Vista de demostración local</b><span>No representa un sistema hospitalario real.</span></div>
      <div className="title-block">
        <p className="eyebrow">Recepción para personal de atención</p>
        <h1>Mensaje de la persona</h1>
      </div>
      {displayed ? (
        <section className="received-message" aria-label="Mensaje mostrado">
          <small>Mensaje mostrado en este dispositivo</small>
          <blockquote>{message}</blockquote>
          <div>
            <span><Icon name="medical" />Categoría: {category || "Comunicación durante la atención"}</span>
            <span><Icon name="text" />Preferencias de comunicación: {prefs.length ? prefs.join(", ") : "sin indicar"}</span>
          </div>
        </section>
      ) : (
        <section className="received-message empty" aria-label="Sin mensaje mostrado">
          <small>Sin mensaje</small>
          <p className="empty-text">Todavía no se ha mostrado ningún mensaje. Prepara uno y elige «Mostrar en pantalla completa» para verlo aquí.</p>
          <Button variant="secondary" onClick={() => go("hospital")}>Ir a comunicación durante la atención</Button>
        </section>
      )}
      <section className="status-legend" aria-labelledby="states-title">
        <h2 id="states-title">Estados de esta demostración</h2>
        <ol>
          {steps.map((s) => (
            <li key={s.id} className={s.done ? "done" : ""}>
              <i className={s.id} aria-hidden="true" />
              <b>{s.title}</b>
              <span>{s.text} <strong>{s.done ? "Hecho." : "Pendiente."}</strong></span>
            </li>
          ))}
        </ol>
      </section>
      <p className="muted-note"><Icon name="privacy" />No se envió información a una institución, profesional o familiar.</p>
    </main>
  );
}
