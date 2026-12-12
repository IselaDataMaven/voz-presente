import { useEffect, useState } from "react";
import { Brand } from "@/components/common/Brand";
import { Icon } from "@/components/common/Icon";
import type { RouteId } from "@/types";
import { ThemePicker } from "./ThemePicker";

const MINE: RouteId[] = ["mine", "library", "composer", "audio", "pictograms", "body", "lsm"];
const CARE: RouteId[] = ["hospital", "reception"];

export function Header({ route, go }: { route: RouteId; go: (r: RouteId) => void }) {
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [route]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);
  if (route === "welcome") return null;
  const mineActive = MINE.includes(route);
  const careActive = CARE.includes(route);
  return (
    <header className="header">
      <button type="button" onClick={() => go("home")} aria-label="Ir al inicio"><Brand compact /></button>
      <nav className="main-nav" aria-label="Navegación principal">
        <button type="button" className={mineActive ? "active" : ""} aria-current={mineActive ? "page" : undefined} onClick={() => go("mine")}>Mi comunicación</button>
        <button type="button" className={careActive ? "active" : ""} aria-current={careActive ? "page" : undefined} onClick={() => go("hospital")}>
          <Icon name="medical" size={17} />Estoy recibiendo atención
        </button>
      </nav>
      <div className="header-actions">
        <ThemePicker compact />
        <button type="button" className="icon-btn" onClick={() => go("settings")} aria-label="Preferencias de accesibilidad"><Icon name="access" /></button>
        <button type="button" className="menu-btn" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? "Cerrar menú" : "Abrir menú"}>
          <Icon name={menu ? "close" : "menu"} />
        </button>
      </div>
      {menu && (
        <nav className="mobile-menu" id="mobile-menu" aria-label="Menú móvil">
          <button type="button" onClick={() => go("mine")}>Mi comunicación</button>
          <button type="button" onClick={() => go("hospital")}>Estoy recibiendo atención</button>
          <button type="button" onClick={() => go("settings")}>Accesibilidad y temas</button>
          <button type="button" onClick={() => go("privacy")}>Privacidad e información</button>
          <button type="button" onClick={() => go("exit")}>Finalizar</button>
          <ThemePicker />
        </nav>
      )}
    </header>
  );
}
