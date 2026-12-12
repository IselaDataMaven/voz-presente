import { useEffect, useRef, useState } from "react";

type Screen = "welcome" | "preferences" | "home" | "mine" | "library" | "composer" | "audio" | "pictograms" | "body" | "hospital" | "reception" | "lsm" | "settings" | "privacy" | "exit";
type Theme = "light" | "dark" | "calm" | "system";
type IconName = "access" | "arrow" | "audio" | "back" | "body" | "check" | "chevron" | "close" | "copy" | "edit" | "eye" | "help" | "home" | "info" | "medical" | "menu" | "message" | "moon" | "pause" | "people" | "picture" | "play" | "privacy" | "reset" | "settings" | "stop" | "sun" | "text" | "video";

const pathMap: Record<IconName, React.ReactNode> = {
  access: <><circle cx="12" cy="4.5" r="2"/><path d="M4 8.5h16M12 8.5V14m0 0-4 6m4-6 4 6"/></>,
  arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
  audio: <><path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/></>,
  back: <><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></>,
  body: <><circle cx="12" cy="4" r="2"/><path d="M8 8c1.5-1 6.5-1 8 0l1 5-2 1-1 7h-4l-1-7-2-1Z"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  close: <path d="M6 6l12 12M18 6 6 18"/>,
  copy: <><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>,
  edit: <><path d="M12 20h9"/><path d="m16 3 5 5L8 21l-5 1 1-5Z"/></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3 2.5c-.5.2-.5.9-.5 1.5M12 17h.01"/></>,
  home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
  medical: <><path d="M8 3h8l1 4H7Z"/><rect x="4" y="7" width="16" height="14" rx="2"/><path d="M12 11v6M9 14h6"/></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  message: <><path d="M4 4h16v13H8l-4 4Z"/><path d="M8 9h8M8 13h5"/></>,
  moon: <path d="M20 15a8 8 0 0 1-11-11 8.5 8.5 0 1 0 11 11Z"/>,
  pause: <path d="M9 8v8M15 8v8"/>,
  people: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/></>,
  picture: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m21 15-5-5L5 21"/></>,
  play: <path d="m9 7 8 5-8 5Z"/>,
  privacy: <><path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6Z"/><path d="m9 12 2 2 4-4"/></>,
  reset: <><path d="M4 10a8 8 0 1 1 2 8"/><path d="M4 4v6h6"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a7 7 0 0 0-1.6-1L14.5 3h-5L9 6.1a7 7 0 0 0-1.6 1L5 6.1 3 9.5 5.1 11a7 7 0 0 0 0 2L3 14.5 5 18l2.4-1.1a7 7 0 0 0 1.6 1l.5 3.1h5l.5-3.1a7 7 0 0 0 1.6-1L19 18l2-3.5-2.1-1.5a7 7 0 0 0 .1-1Z"/></>,
  stop: <rect x="8" y="8" width="8" height="8" rx="1"/>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
  text: <path d="M5 5h14M12 5v14M8 19h8"/>,
  video: <><rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2Z"/></>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{pathMap[name]}</svg>;
}

const quickMessages = [
  "Necesito agua, por favor.", "Necesito cambiar de posición.", "Tengo frío.", "Necesito ir al baño.",
  "No puedo hablar en este momento.", "Necesito tiempo para responder.", "No entiendo.", "Por favor, repita más despacio.",
  "Sí.", "No.", "No lo sé.", "Espera.",
];

const hospitalMessages = [
  "No puedo hablar en este momento.", "Necesito tiempo para responder.", "Por favor, haga preguntas de sí o no.", "Necesito ayuda.",
  "Necesito explicar algo.", "No entiendo.", "Quiero hablar en privado.", "Por favor, contacte a mi familiar.",
];

const preferenceOptions = [
  ["text", "Texto", "Prefiero leer y escribir.", "text"],
  ["pictograms", "Pictogramas", "Prefiero apoyos visuales.", "picture"],
  ["audio", "Audio", "Quiero escuchar los mensajes.", "audio"],
  ["quick", "Mensajes rápidos", "Quiero frases listas para usar.", "message"],
] as const;

function Brand({ compact = false }: { compact?: boolean }) {
  return <span className={`brand ${compact ? "compact" : ""}`}><i aria-hidden="true"><span /><span /><span /></i><b>VOZ <strong>PRESENTE</strong></b></span>;
}

function Button({ children, onClick, icon, variant = "primary", disabled = false }: { children: React.ReactNode; onClick?: () => void; icon?: IconName; variant?: "primary" | "secondary" | "quiet" | "danger"; disabled?: boolean }) {
  return <button className={`btn btn-${variant}`} onClick={onClick} disabled={disabled}>{icon && <Icon name={icon} />}<span>{children}</span>{variant === "primary" && !icon && <Icon name="arrow" />}</button>;
}

function ThemePicker({ theme, setTheme, compact = false }: { theme: Theme; setTheme: (t: Theme) => void; compact?: boolean }) {
  return <div className={`theme-picker ${compact ? "compact" : ""}`} role="group" aria-label="Tema visual">
    {([["light", "Claro", "sun"], ["dark", "Oscuro", "moon"], ["calm", "Baja estimulación", "eye"]] as const).map(([id, label, icon]) =>
      <button key={id} className={theme === id ? "selected" : ""} onClick={() => setTheme(id)} aria-pressed={theme === id}><Icon name={icon} size={17} />{!compact && <span>{label}</span>}</button>
    )}
  </div>;
}

function Header({ screen, go, theme, setTheme }: { screen: Screen; go: (s: Screen) => void; theme: Theme; setTheme: (t: Theme) => void }) {
  const [menu, setMenu] = useState(false);
  if (screen === "welcome") return null;
  return <header className="header">
    <button onClick={() => go("home")} aria-label="Ir al inicio"><Brand compact /></button>
    <nav className="main-nav" aria-label="Navegación principal">
      <button className={["mine","library","composer","audio","pictograms","body"].includes(screen) ? "active" : ""} onClick={() => go("mine")}>Mi comunicación</button>
      <button className={["hospital","reception"].includes(screen) ? "active" : ""} onClick={() => go("hospital")}><Icon name="medical" size={17} />Estoy recibiendo atención</button>
    </nav>
    <div className="header-actions">
      <ThemePicker compact theme={theme} setTheme={setTheme} />
      <button className="icon-btn" onClick={() => go("settings")} aria-label="Preferencias de accesibilidad"><Icon name="access" /></button>
      <button className="menu-btn" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Abrir menú"><Icon name={menu ? "close" : "menu"} /></button>
    </div>
    {menu && <nav className="mobile-menu"><button onClick={() => { go("mine"); setMenu(false); }}>Mi comunicación</button><button onClick={() => { go("hospital"); setMenu(false); }}>Estoy recibiendo atención</button><button onClick={() => { go("settings"); setMenu(false); }}>Accesibilidad</button><button onClick={() => { go("privacy"); setMenu(false); }}>Privacidad e información</button></nav>}
  </header>;
}

function Footer({ go }: { go: (s: Screen) => void }) {
  return <footer><Brand compact /><span>Comunicación accesible y local</span><button onClick={() => go("privacy")}>Privacidad e información</button><button onClick={() => go("exit")}>Finalizar</button></footer>;
}

function Back({ go, to = "home", label = "Volver" }: { go: (s: Screen) => void; to?: Screen; label?: string }) {
  return <button className="back" onClick={() => go(to)}><Icon name="back" size={18} />{label}</button>;
}

function Welcome({ go, theme, setTheme }: { go: (s: Screen) => void; theme: Theme; setTheme: (t: Theme) => void }) {
  return <main className="welcome">
    <div className="welcome-top"><Brand /><ThemePicker theme={theme} setTheme={setTheme} /></div>
    <div className="welcome-grid">
      <section className="welcome-copy">
        <p className="eyebrow">Comunicación accesible</p>
        <h1>Tu voz no tiene que sonar<br />para ser <em>escuchada.</em></h1>
        <p className="lead">Una herramienta para expresar lo que necesitas, a tu ritmo y de la forma que prefieras.</p>
        <div className="welcome-actions"><Button onClick={() => go("preferences")}>Comenzar</Button><button className="text-link" onClick={() => document.getElementById("how")?.scrollIntoView({ behavior: "smooth" })}>Conocer cómo funciona</button></div>
        <div className="privacy-brief"><Icon name="privacy" size={19} /><p><b>Tu comunicación es privada.</b><span>Las funciones esenciales operan localmente. No usamos cámara ni micrófono.</span></p></div>
      </section>
      <aside className="welcome-panel" id="how">
        <p className="panel-index">01 / 03</p>
        <div className="panel-icon"><Icon name="message" size={29} /></div>
        <p className="eyebrow">Expresa lo que necesitas</p>
        <h2>Elige, escribe o muestra un mensaje.</h2>
        <p>VOZ PRESENTE te ofrece diferentes formas de comunicarte sin asumir cómo debes hacerlo.</p>
        <ol><li className="active"><span>1</span>Elige cómo comunicarte</li><li><span>2</span>Prepara tu mensaje</li><li><span>3</span>Muéstralo o escúchalo</li></ol>
      </aside>
    </div>
    <div className="disclaimer"><Icon name="info" size={16} />VOZ PRESENTE no es un dispositivo médico ni un sistema de emergencias.</div>
  </main>;
}

function Preferences({ go, selected, setSelected }: { go: (s: Screen) => void; selected: string[]; setSelected: (s: string[]) => void }) {
  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);
  return <main className="page prefs-page"><Back go={go} to="welcome" /><div className="title-block"><p className="eyebrow">Configura tu experiencia</p><h1>¿Cómo prefieres comunicarte?</h1><p>Selecciona todas las opciones que te resulten útiles. Puedes cambiarlas en cualquier momento.</p></div>
    <div className="mode-grid">{preferenceOptions.map(([id, title, desc, icon]) => <button key={id} className={`mode-card ${selected.includes(id) ? "selected" : ""}`} onClick={() => toggle(id)} aria-pressed={selected.includes(id)}><span className="mode-icon"><Icon name={icon} size={25} /></span><span><b>{title}</b><small>{desc}</small></span><i>{selected.includes(id) && <Icon name="check" size={15} />}</i></button>)}</div>
    <button className="settings-strip" onClick={() => go("settings")}><span><Icon name="access" /><b>Ajustes de accesibilidad</b></span><small>Tamaño de texto, contraste, botones y más</small><Icon name="chevron" /></button>
    <div className="prefs-actions"><Button onClick={() => go("home")}>Guardar y continuar</Button><button className="text-link" onClick={() => go("home")}>Continuar sin configurar</button></div>
    <p className="muted-note"><Icon name="info" size={16} />No necesitas indicar un diagnóstico para personalizar la interfaz.</p>
  </main>;
}

function Home({ go }: { go: (s: Screen) => void }) {
  return <main className="page home-page">
    <div className="title-block"><p className="eyebrow">Inicio</p><h1>¿Qué necesitas hacer?</h1><p>Elige una sección. Siempre puedes volver aquí.</p></div>
    <div className="section-choice">
      <button className="choice-card" onClick={() => go("mine")}><span className="choice-number">01</span><span className="choice-icon"><Icon name="message" size={31} /></span><span><small>Para el día a día</small><b>Mi comunicación</b><em>Expresa necesidades, preferencias y pensamientos con mensajes, texto o pictogramas.</em></span><i>Explorar opciones <Icon name="arrow" /></i></button>
      <button className="choice-card urgent" onClick={() => go("hospital")}><span className="choice-number">02</span><span className="choice-icon"><Icon name="medical" size={31} /></span><span><small>Acceso rápido</small><b>Estoy recibiendo atención</b><em>Comunícate de forma inmediata durante una interacción de salud.</em></span><i>Abrir comunicación <Icon name="arrow" /></i></button>
    </div>
    <div className="home-local"><Icon name="privacy" /><p><b>Funciona de forma local</b><span>Los mensajes esenciales no necesitan cámara, micrófono ni conexión a Internet.</span></p><button onClick={() => go("privacy")}>Saber más</button></div>
  </main>;
}

const tools: [IconName, string, string, Screen][] = [
  ["message", "Mensajes rápidos", "Frases listas para comunicar necesidades frecuentes.", "library"],
  ["edit", "Escribir un mensaje", "Escribe con tus propias palabras y muéstralo.", "composer"],
  ["picture", "Pictogramas", "Construye un mensaje con apoyos visuales.", "pictograms"],
  ["audio", "Escuchar un mensaje", "Reproduce texto en voz alta con controles claros.", "audio"],
  ["body", "Dolor o molestia", "Señala una zona y expresa su intensidad.", "body"],
  ["settings", "Mis preferencias", "Ajusta la interfaz a tus necesidades.", "settings"],
  ["video", "Recursos de LSM", "Consulta el estado de recursos validados en LSM.", "lsm"],
];

function Mine({ go, setMessage }: { go: (s: Screen) => void; setMessage: (m: string) => void }) {
  return <main className="page"><div className="page-heading"><div><p className="eyebrow">Mi comunicación</p><h1>¿Cómo quieres comunicarte?</h1><p>Elige una herramienta. Puedes cambiar de opción cuando quieras.</p></div><Button variant="secondary" icon="medical" onClick={() => go("hospital")}>Atención médica</Button></div>
    <div className="tool-grid">{tools.map(([icon, title, desc, screen]) => <button className={`tool-card ${screen === "audio" ? "audio-tool" : ""}`} key={title} onClick={() => go(screen)}><span><Icon name={icon} size={25} /></span><b>{title}</b><p>{desc}</p><i><Icon name="arrow" /></i></button>)}</div>
    <section className="recent"><div><p className="eyebrow">Acceso rápido</p><h2>Mensajes frecuentes</h2></div><div>{["Necesito tiempo para responder.", "Sí.", "No.", "Necesito ayuda."].map(m => <button key={m} onClick={() => { setMessage(m); go("composer"); }}>{m}<Icon name="chevron" size={16} /></button>)}</div></section>
  </main>;
}

function Library({ go, setMessage }: { go: (s: Screen) => void; setMessage: (m: string) => void }) {
  const categories = ["Todas", "Necesidades básicas", "Dificultades de comunicación", "Comodidad", "Preferencias", "Atención de salud", "Sí / No / Duda"];
  const [category, setCategory] = useState("Todas");
  return <main className="page"><Back go={go} to="mine" /><div className="title-row"><div className="title-block"><p className="eyebrow">Biblioteca</p><h1>Mensajes rápidos</h1><p>Selecciona una frase para prepararla.</p></div><Button variant="secondary" icon="edit" onClick={() => go("composer")}>Escribir otro mensaje</Button></div>
    <div className="category-tabs" role="tablist" aria-label="Categorías de mensajes">{categories.map(c => <button role="tab" aria-selected={category === c} className={category === c ? "active" : ""} key={c} onClick={() => setCategory(c)}>{c}</button>)}</div>
    <div className="message-grid">{quickMessages.map(m => <button key={m} onClick={() => { setMessage(m); go("composer"); }}><Icon name="message" size={19} /><span>{m}</span><Icon name="chevron" size={17} /></button>)}</div>
  </main>;
}

function useSpeech(message: string) {
  const [state, setState] = useState<"idle" | "playing" | "paused" | "unavailable">("idle");
  const [rate, setRate] = useState(1);
  const available = typeof window !== "undefined" && "speechSynthesis" in window;
  const play = () => {
    if (!available || !message.trim()) { setState("unavailable"); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "es-MX"; utterance.rate = rate; utterance.onend = () => setState("idle"); utterance.onerror = () => setState("idle");
    window.speechSynthesis.speak(utterance); setState("playing");
  };
  const pause = () => { window.speechSynthesis?.pause(); setState("paused"); };
  const resume = () => { window.speechSynthesis?.resume(); setState("playing"); };
  const stop = () => { window.speechSynthesis?.cancel(); setState("idle"); };
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  return { state, rate, setRate, play, pause, resume, stop };
}

function Composer({ go, message, setMessage, present }: { go: (s: Screen) => void; message: string; setMessage: (m: string) => void; present: () => void }) {
  const speech = useSpeech(message);
  const [copied, setCopied] = useState(false);
  return <main className="page composer-page"><Back go={go} to="mine" /><div className="title-block"><p className="eyebrow">Mensaje personalizado</p><h1>Escribe tu mensaje</h1><p>El texto siempre permanecerá visible, uses o no el audio.</p></div>
    <div className="composer-layout"><section className="composer-box"><label htmlFor="message">Tu mensaje</label><textarea id="message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Escribe aquí lo que quieres comunicar…" maxLength={300} /><span className="count">{message.length} / 300</span>
      <div className="composer-tools"><Button onClick={present} disabled={!message.trim()} icon="eye">Mostrar en grande</Button><Button variant="secondary" onClick={speech.state === "playing" ? speech.pause : speech.state === "paused" ? speech.resume : speech.play} disabled={!message.trim()} icon={speech.state === "playing" ? "pause" : "play"}>{speech.state === "playing" ? "Pausar" : speech.state === "paused" ? "Continuar" : "Escuchar"}</Button><button className="small-action" onClick={() => { navigator.clipboard?.writeText(message); setCopied(true); }} disabled={!message}><Icon name={copied ? "check" : "copy"} />{copied ? "Copiado" : "Copiar"}</button><button className="small-action" onClick={() => { speech.stop(); setMessage(""); }} disabled={!message}><Icon name="close" />Limpiar</button></div>
    </section>
    <aside className="composer-aside"><Icon name="privacy" /><h2>Este mensaje permanece en tu dispositivo</h2><p>No se envía a hospitales, familiares ni otras personas. Tú decides cuándo mostrarlo.</p><button onClick={() => go("privacy")}>Cómo protegemos tu privacidad</button></aside></div>
  </main>;
}

function AudioScreen({ go, message, setMessage }: { go: (s: Screen) => void; message: string; setMessage: (m: string) => void }) {
  const speech = useSpeech(message);
  return <main className="page audio-page"><Back go={go} to="mine" /><div className="title-block"><p className="eyebrow">Reproducción de voz</p><h1>Escuchar un mensaje</h1><p>El mensaje siempre se muestra por escrito.</p></div>
    <section className={`audio-player ${speech.state === "playing" ? "playing" : ""}`}><div className="audio-status"><span><Icon name="audio" size={25} /></span><p><small>Estado</small><b>{speech.state === "playing" ? "Reproduciendo mensaje" : speech.state === "paused" ? "Audio en pausa" : speech.state === "unavailable" ? "Audio no disponible" : "Listo para reproducir"}</b></p></div>
      <label htmlFor="audio-message">Mensaje escrito</label><textarea id="audio-message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Escribe o selecciona un mensaje…" />
      <div className="audio-controls"><button className="round-control primary" onClick={speech.state === "playing" ? speech.pause : speech.state === "paused" ? speech.resume : speech.play} aria-label={speech.state === "playing" ? "Pausar" : "Reproducir"}><Icon name={speech.state === "playing" ? "pause" : "play"} size={26} /></button><button className="round-control" onClick={speech.stop} aria-label="Detener"><Icon name="stop" size={23} /></button><label>Velocidad<select value={speech.rate} onChange={e => speech.setRate(Number(e.target.value))}><option value=".75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></label></div>
      {speech.state === "unavailable" && <p className="inline-error"><Icon name="info" />La reproducción de voz no está disponible aquí. Puedes mostrar el texto en pantalla.</p>}
    </section>
  </main>;
}

const pictograms = [["Agua", "water"], ["Baño", "bath"], ["Dolor", "pain"], ["Descansar", "rest"], ["Frío", "cold"], ["Calor", "hot"], ["Sí", "yes"], ["No", "no"]];
function Pictograms({ go, setMessage, present }: { go: (s: Screen) => void; setMessage: (m: string) => void; present: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [category, setCategory] = useState("Necesidades");
  const sentence = selected.length ? `Necesito comunicar: ${selected.join(", ").toLowerCase()}.` : "";
  const visible = category === "Respuestas" ? pictograms.slice(6) : category === "Comodidad" ? pictograms.slice(3, 6) : pictograms.slice(0, 6);
  return <main className="page"><Back go={go} to="mine" /><div className="title-block"><p className="eyebrow">Apoyos visuales</p><h1>Comunicación con pictogramas</h1><p>Selecciona una o más opciones. Cada imagen incluye una etiqueta escrita.</p></div>
    <div className="pictogram-categories" role="tablist" aria-label="Categorías de pictogramas">{["Necesidades", "Respuestas", "Comodidad"].map(c => <button role="tab" aria-selected={category === c} className={category === c ? "active" : ""} onClick={() => setCategory(c)} key={c}>{c}</button>)}</div>
    <div className="pictogram-grid">{visible.map(([label, id]) => <button className={selected.includes(label) ? "selected" : ""} key={id} onClick={() => setSelected(selected.includes(label) ? selected.filter(x => x !== label) : [...selected, label])}><Pictogram type={id} /><b>{label}</b>{selected.includes(label) && <i><Icon name="check" size={14} /></i>}</button>)}</div>
    <div className="selected-preview"><div><small>Mensaje preparado</small><p>{sentence || "Selecciona un pictograma para preparar un mensaje."}</p></div><Button disabled={!sentence} onClick={() => { setMessage(sentence); present(); }} icon="eye">Mostrar mensaje</Button></div>
    <p className="validation-note"><Icon name="info" size={16} />Los pictogramas son apoyos visuales generales; el texto confirma el significado seleccionado.</p>
  </main>;
}

function Pictogram({ type }: { type: string }) {
  const contents: Record<string, React.ReactNode> = {
    water: <><path d="M12 3s-5 6-5 10a5 5 0 0 0 10 0c0-4-5-10-5-10Z"/><path d="M10 15c.5 1 1.2 1.5 2.5 1.5"/></>,
    bath: <><path d="M4 11h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM7 11V6a2 2 0 0 1 4 0"/></>,
    pain: <><path d="m13 2-2 8h5l-6 12 2-9H7Z"/></>,
    rest: <><path d="M4 16V8M4 13h16v5M7 13V9h6a3 3 0 0 1 3 3v1"/></>,
    cold: <><path d="M12 2v20M4 7l16 10M4 17 20 7M8 4l4 3 4-3M8 20l4-3 4 3"/></>,
    hot: <><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></>,
    yes: <path d="m5 12 4 4L19 6"/>,
    no: <path d="M6 6l12 12M18 6 6 18"/>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{contents[type]}</svg>;
}

function BodyMap({ go, setMessage, present }: { go: (s: Screen) => void; setMessage: (m: string) => void; present: () => void }) {
  const [view, setView] = useState("frente"); const [region, setRegion] = useState(""); const [level, setLevel] = useState(0);
  const statement = region ? `Tengo una molestia en ${region.toLowerCase()}${level ? `, con intensidad ${level} de 5` : ""}.` : "";
  return <main className="page"><Back go={go} to="mine" /><div className="title-block"><p className="eyebrow">Dolor o molestia</p><h1>Señala dónde sientes molestia</h1><p>Esta selección comunica tu percepción. No realiza una interpretación médica.</p></div>
    <div className="body-layout"><section className="body-card"><div className="view-switch"><button className={view === "frente" ? "active" : ""} onClick={() => setView("frente")}>Vista frontal</button><button className={view === "espalda" ? "active" : ""} onClick={() => setView("espalda")}>Vista posterior</button></div><BodyFigure selected={region} select={setRegion} back={view === "espalda"} /></section>
      <section className="body-options"><div><small>1 · Zona seleccionada</small><h2>{region || "Ninguna zona seleccionada"}</h2><p>Toca una zona del cuerpo o elige de la lista.</p><select value={region} onChange={e => setRegion(e.target.value)} aria-label="Zona del cuerpo"><option value="">Elegir zona</option>{["Cabeza", "Pecho", "Abdomen", "Brazo izquierdo", "Brazo derecho", "Pierna izquierda", "Pierna derecha", "Espalda"].map(x => <option key={x}>{x}</option>)}</select></div>
        <div><small>2 · Intensidad de la molestia</small><h2>¿Qué tan intensa es?</h2><div className="intensity">{[1,2,3,4,5].map(n => <button className={level === n ? "selected" : ""} onClick={() => setLevel(n)} key={n} aria-label={`Intensidad ${n} de 5`}>{n}</button>)}</div><div className="intensity-labels"><span>Leve</span><span>Muy intensa</span></div></div>
        <div className="body-preview"><small>Mensaje preparado</small><p>{statement || "Completa una selección para preparar el mensaje."}</p><Button disabled={!statement} onClick={() => { setMessage(statement); present(); }} icon="eye">Mostrar mensaje</Button></div>
      </section></div>
  </main>;
}

function BodyFigure({ selected, select, back }: { selected: string; select: (s: string) => void; back: boolean }) {
  const part = (name: string, cls: string) => <button className={`${cls} ${selected === name ? "selected" : ""}`} onClick={() => select(name)} aria-label={`Seleccionar ${name}`} />;
  return <div className="body-figure" aria-label={`Figura humana, vista ${back ? "posterior" : "frontal"}`}><div className="figure-shape"><span className="head" /><span className="torso" /><span className="arm left" /><span className="arm right" /><span className="leg left" /><span className="leg right" /></div>{part("Cabeza","hit head-hit")}{part(back ? "Espalda" : "Pecho","hit chest-hit")}{part("Abdomen","hit belly-hit")}{part("Brazo izquierdo","hit left-arm-hit")}{part("Brazo derecho","hit right-arm-hit")}{part("Pierna izquierda","hit left-leg-hit")}{part("Pierna derecha","hit right-leg-hit")}</div>;
}

function Hospital({ go, setMessage, present }: { go: (s: Screen) => void; setMessage: (m: string) => void; present: () => void }) {
  const [selected, setSelected] = useState("");
  return <main className="hospital-page"><div className="hospital-top"><div><p className="eyebrow">Comunicación durante la atención</p><h1>¿Qué necesitas comunicar?</h1><p>Selecciona un mensaje. Después podrás mostrarlo en pantalla completa.</p></div><button className="exit-hospital" onClick={() => go("home")}><Icon name="close" />Salir de esta sección</button></div>
    <button className={`help-message ${selected === "Necesito ayuda." ? "selected" : ""}`} onClick={() => setSelected("Necesito ayuda.")}><span><Icon name="help" size={28} /></span><b>Necesito ayuda</b><small>Comunicar esta necesidad en pantalla</small>{selected === "Necesito ayuda." && <Icon name="check" />}</button>
    <div className="hospital-grid">{hospitalMessages.filter(m => m !== "Necesito ayuda.").map(m => <button className={selected === m ? "selected" : ""} key={m} onClick={() => setSelected(m)}><span>{m}</span>{selected === m ? <Icon name="check" size={20} /> : <Icon name="chevron" size={18} />}</button>)}</div>
    <div className="hospital-action"><div><small>Mensaje preparado</small><p>{selected || "Selecciona un mensaje para continuar."}</p></div><Button disabled={!selected} icon="eye" onClick={() => { setMessage(selected); present(); }}>Mostrar en pantalla completa</Button></div>
    <div className="local-warning"><Icon name="info" /><p><b>Este mensaje solo se muestra en este dispositivo.</b><span>No se ha enviado una alerta ni una notificación a personal médico, familiares o servicios de emergencia.</span></p><button onClick={() => go("reception")}>Ver demostración de recepción local</button></div>
  </main>;
}

function Reception({ go, message }: { go: (s: Screen) => void; message: string }) {
  return <main className="page reception-page"><Back go={go} to="hospital" /><div className="simulation-banner"><Icon name="info" /><b>Vista de demostración local</b><span>No representa un sistema hospitalario real.</span></div><div className="title-block"><p className="eyebrow">Recepción para personal de atención</p><h1>Mensaje de la persona</h1></div>
    <section className="received-message"><small>Mensaje mostrado en este dispositivo</small><blockquote>{message || "Necesito tiempo para responder."}</blockquote><div><span><Icon name="medical" />Categoría: Comunicación durante la atención</span><span><Icon name="text" />Preferencia: Respuesta con texto</span></div></section>
    <div className="status-legend"><h2>Estados de esta demostración</h2><div><p><i className="prepared" /><b>Mensaje preparado</b><span>Elegido por la persona.</span></p><p><i className="displayed" /><b>Mensaje mostrado</b><span>Visible en esta pantalla.</span></p><p><i className="received" /><b>Recepción local</b><span>Solo representa esta vista.</span></p></div></div>
    <p className="muted-note"><Icon name="privacy" />No se envió información a una institución, profesional o familiar.</p>
  </main>;
}

function Lsm({ go }: { go: (s: Screen) => void }) {
  return <main className="page"><Back go={go} to="mine" /><div className="title-block"><p className="eyebrow">Recursos de comunicación</p><h1>Lengua de Señas Mexicana</h1><p>Área preparada para alojar recursos revisados por personas calificadas en LSM.</p></div>
    <div className="lsm-layout"><section className="video-empty"><div><Icon name="video" size={34} /><h2>Video validado no disponible</h2><p>Este espacio no genera ni interpreta señas automáticamente.</p><Button variant="secondary" disabled>Recurso no disponible</Button></div><span>Subtítulos disponibles cuando exista contenido validado</span></section>
      <aside className="lsm-copy"><p className="eyebrow">Contenido responsable</p><h2>Acerca de estos recursos</h2><p>Los videos de LSM deben ser validados por profesionales calificados y, preferentemente, por integrantes de la comunidad Sorda.</p><div><Icon name="check" /><span><b>Equivalente escrito</b><small>Se mostrará junto a cada video.</small></span></div><div><Icon name="check" /><span><b>Controles accesibles</b><small>Reproducción, pausa y subtítulos.</small></span></div><div><Icon name="close" /><span><b>Sin traducción automática</b><small>No presentamos español escrito como LSM.</small></span></div></aside>
    </div>
  </main>;
}

type SettingsState = { text: "normal" | "large" | "xlarge"; contrast: boolean; buttons: boolean; simple: boolean; motion: boolean; steps: boolean; audio: boolean };
function Settings({ go, theme, setTheme, prefs, setPrefs }: { go: (s: Screen) => void; theme: Theme; setTheme: (t: Theme) => void; prefs: SettingsState; setPrefs: (p: SettingsState) => void }) {
  const toggle = (key: keyof SettingsState) => setPrefs({ ...prefs, [key]: !prefs[key] });
  return <main className="page settings-page"><Back go={go} /><div className="title-block"><p className="eyebrow">Personaliza la experiencia</p><h1>Accesibilidad y apariencia</h1><p>Configura la interfaz sin indicar una condición o diagnóstico.</p></div>
    <section className="settings-section"><h2>Texto</h2><div className="segmented" role="group" aria-label="Tamaño de texto">{(["normal","large","xlarge"] as const).map((x, i) => <button className={prefs.text === x ? "active" : ""} onClick={() => setPrefs({...prefs,text:x})} key={x}><span style={{fontSize: `${14 + i*3}px`}}>Aa</span>{["Normal","Grande","Muy grande"][i]}</button>)}</div></section>
    <section className="settings-section"><h2>Tema visual</h2><div className="theme-cards">{([["light","Claro","Superficies luminosas y nítidas.","sun"],["dark","Oscuro","Fondo azul profundo y texto suave.","moon"],["calm","Baja estimulación","Menos brillo y contraste moderado.","eye"],["system","Seguir sistema","Usa la preferencia del dispositivo.","settings"]] as const).map(([id,title,desc,icon]) => <button className={theme === id ? "selected" : ""} onClick={() => setTheme(id)} key={id}><Icon name={icon}/><span><b>{title}</b><small>{desc}</small></span><i>{theme === id && <Icon name="check" size={15}/>}</i></button>)}</div></section>
    <section className="settings-section"><h2>Interacción y contenido</h2><div className="toggle-list">{[
      ["contrast","Contraste alto","Aumenta la diferencia entre texto, fondo y bordes."],["buttons","Botones grandes","Amplía las áreas de interacción."],["simple","Interfaz simplificada","Reduce elementos secundarios en las pantallas."],["motion","Reducir movimiento","Desactiva transiciones y desplazamientos animados."],["steps","Guía paso a paso","Añade indicaciones breves durante las tareas."],["audio","Reproducción de voz opcional","Muestra acciones para escuchar mensajes."]
    ].map(([key,title,desc]) => <label key={key}><span><b>{title}</b><small>{desc}</small></span><input type="checkbox" checked={Boolean(prefs[key as keyof SettingsState])} onChange={() => toggle(key as keyof SettingsState)} /><i aria-hidden="true"><span /></i></label>)}</div></section>
    <section className="reader-guidance"><Icon name="access" /><div><h2>Navegación con lector de pantalla</h2><p>Las regiones, encabezados, controles y estados tienen etiquetas. Usa los comandos habituales de tu lector para recorrerlos.</p></div></section>
  </main>;
}

function Privacy({ go }: { go: (s: Screen) => void }) {
  const items = ["No utilizamos identificación biométrica ni reconocimiento facial.", "No creamos huellas de voz.", "No almacenamos grabaciones de cámara o micrófono.", "No solicitamos información médica innecesaria.", "No compartimos información automáticamente con familiares u hospitales.", "Las funciones esenciales están diseñadas para operar localmente."];
  return <main className="page privacy-page"><Back go={go} /><div className="title-block"><p className="eyebrow">Privacidad e información</p><h1>Tu comunicación te pertenece</h1><p>Explicamos con claridad qué hace y qué no hace esta demostración.</p></div>
    <section className="privacy-hero"><Icon name="privacy" size={31} /><div><h2>Privacidad desde el diseño</h2><p>VOZ PRESENTE prioriza la comunicación local y evita recopilar información que no necesita.</p></div></section>
    <div className="privacy-list">{items.map(i => <div key={i}><span><Icon name="check" size={16} /></span><p>{i}</p></div>)}</div>
    <section className="important-info"><h2>Importante</h2><div><Icon name="info" /><p><b>No es un sistema de emergencias</b><span>VOZ PRESENTE no envía alertas ni sustituye a los servicios de emergencia.</span></p></div><div><Icon name="medical" /><p><b>No es un dispositivo médico</b><span>No diagnostica, interpreta síntomas ni reemplaza a profesionales de salud o intérpretes.</span></p></div></section>
  </main>;
}

function Exit({ go, reset }: { go: (s: Screen) => void; reset: () => void }) {
  return <main className="exit-page"><div className="exit-icon"><Icon name="reset" size={30} /></div><p className="eyebrow">Finalizar demostración</p><h1>¿Quieres terminar esta sesión?</h1><p>Al finalizar se borrarán el mensaje actual, las selecciones de pictogramas y las zonas corporales elegidas.</p><div className="remain-note"><Icon name="settings" /><p><b>Tus preferencias pueden permanecer</b><span>El tema y los ajustes de accesibilidad pueden conservarse en este dispositivo para la próxima vez.</span></p></div><div className="exit-actions"><Button variant="danger" onClick={reset}>Finalizar y borrar mensajes</Button><Button variant="secondary" onClick={() => go("home")}>Seguir usando VOZ PRESENTE</Button></div></main>;
}

function Presentation({ message, close, goReception }: { message: string; close: () => void; goReception: () => void }) {
  const speech = useSpeech(message);
  return <div className="presentation" role="dialog" aria-modal="true" aria-label="Mensaje en pantalla completa"><div className="presentation-top"><Brand compact /><span><i />Mensaje mostrado</span><button onClick={close}><Icon name="close" />Cerrar</button></div><main><p className="eyebrow">Por favor, lea este mensaje</p><h1>{message}</h1></main><div className="presentation-actions"><Button variant="secondary" icon={speech.state === "playing" ? "pause" : "audio"} onClick={speech.state === "playing" ? speech.pause : speech.state === "paused" ? speech.resume : speech.play}>{speech.state === "playing" ? "Pausar audio" : speech.state === "paused" ? "Continuar audio" : "Escuchar mensaje"}</Button><button onClick={goReception}>Ver recepción local de demostración</button></div><div className="presentation-foot"><Icon name="info" size={16} />Este mensaje solo se muestra en este dispositivo. No se envió ninguna alerta.</div></div>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [theme, setTheme] = useState<Theme>("light");
  const [communicationPrefs, setCommunicationPrefs] = useState<string[]>(["text", "quick"]);
  const [prefs, setPrefs] = useState<SettingsState>({ text: "normal", contrast: false, buttons: false, simple: false, motion: false, steps: true, audio: true });
  const [message, setMessage] = useState("");
  const [presenting, setPresenting] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setPresenting(false); window.scrollTo({ top: 0, behavior: prefs.motion ? "instant" : "smooth" }); mainRef.current?.focus(); }, [screen]);
  const effectiveTheme = theme === "system" ? (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;
  const appClass = ["app", `theme-${effectiveTheme}`, `text-${prefs.text}`, prefs.contrast && "high-contrast", prefs.buttons && "large-buttons", prefs.simple && "simple-ui", prefs.motion && "reduced-motion", !prefs.audio && "no-audio"].filter(Boolean).join(" ");
  const go = (s: Screen) => setScreen(s);
  const show = () => message && setPresenting(true);
  const reset = () => { setMessage(""); setPresenting(false); setScreen("welcome"); };
  return <div className={appClass}>
    <a href="#main" className="skip-link">Saltar al contenido</a>
    <Header screen={screen} go={go} theme={theme} setTheme={setTheme} />
    {prefs.steps && !["welcome", "preferences", "home", "settings"].includes(screen) && <div className="step-hint"><Icon name="info" size={15} />Estás en <b>{screen === "hospital" ? "comunicación durante la atención" : screen === "mine" ? "Mi comunicación" : "una herramienta de comunicación"}</b>. Puedes volver en cualquier momento.</div>}
    <div id="main" ref={mainRef} tabIndex={-1} className="main">
      {screen === "welcome" && <Welcome go={go} theme={theme} setTheme={setTheme} />}
      {screen === "preferences" && <Preferences go={go} selected={communicationPrefs} setSelected={setCommunicationPrefs} />}
      {screen === "home" && <Home go={go} />}
      {screen === "mine" && <Mine go={go} setMessage={setMessage} />}
      {screen === "library" && <Library go={go} setMessage={setMessage} />}
      {screen === "composer" && <Composer go={go} message={message} setMessage={setMessage} present={show} />}
      {screen === "audio" && <AudioScreen go={go} message={message} setMessage={setMessage} />}
      {screen === "pictograms" && <Pictograms go={go} setMessage={setMessage} present={() => setPresenting(true)} />}
      {screen === "body" && <BodyMap go={go} setMessage={setMessage} present={() => setPresenting(true)} />}
      {screen === "hospital" && <Hospital go={go} setMessage={setMessage} present={() => setPresenting(true)} />}
      {screen === "reception" && <Reception go={go} message={message} />}
      {screen === "lsm" && <Lsm go={go} />}
      {screen === "settings" && <Settings go={go} theme={theme} setTheme={setTheme} prefs={prefs} setPrefs={setPrefs} />}
      {screen === "privacy" && <Privacy go={go} />}
      {screen === "exit" && <Exit go={go} reset={reset} />}
    </div>
    {screen !== "welcome" && <Footer go={go} />}
    {presenting && <Presentation message={message} close={() => setPresenting(false)} goReception={() => { setPresenting(false); go("reception"); }} />}
  </div>;
}
