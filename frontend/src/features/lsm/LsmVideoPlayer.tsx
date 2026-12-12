import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import { isResourceAvailable } from "./availability";
import type { LsmResource } from "./types";

/**
 * Reproductor de recursos LSM. Solo reproduce recursos que cumplen las reglas de `isResourceAvailable`.
 * Sin recurso disponible, muestra el estado «no disponible» (nunca genera ni interpreta señas).
 */
export function LsmVideoPlayer({ resource }: { resource: LsmResource | null }) {
  if (!resource || !isResourceAvailable(resource) || !resource.video) {
    return (
      <section className="video-empty" aria-label="Reproductor de video en LSM">
        <div>
          <Icon name="video" size={34} />
          <h2>Video validado no disponible</h2>
          <p>Este espacio no genera ni interpreta señas automáticamente.</p>
          <Button variant="secondary" disabled>Recurso no disponible</Button>
        </div>
        <span>Subtítulos disponibles cuando exista contenido validado</span>
      </section>
    );
  }
  const { video, source, validation } = resource;
  return (
    <section className="video-live" aria-label={`Video en LSM: ${resource.title}`}>
      <video controls playsInline preload="metadata" poster={video.poster} key={resource.id}>
        <source src={video.src} />
        {video.captions.map((c) => (
          <track key={c.src} kind="captions" src={c.src} srcLang={c.lang} label={c.label} />
        ))}
        Tu navegador no puede reproducir este video. El equivalente escrito está debajo.
      </video>
      <div className="video-meta">
        <h2>{resource.title}</h2>
        <p><b>Equivalente escrito:</b> {resource.writtenEquivalent}</p>
        <p>{resource.description}</p>
        {resource.context && <p>{resource.context}</p>}
        <dl>
          <div><dt>Fuente</dt><dd>{source?.name} · {source?.license}</dd></div>
          <div><dt>Validado por</dt><dd>{validation.validatedBy.join(", ")}{validation.validatedAt ? ` (${validation.validatedAt})` : ""}{validation.region ? ` · ${validation.region}` : ""}</dd></div>
        </dl>
      </div>
    </section>
  );
}
