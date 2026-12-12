import { useEffect, useRef } from "react";
import { StatusNotices } from "@/components/accessibility/StatusNotices";
import { Footer } from "@/components/navigation/Footer";
import { Header } from "@/components/navigation/Header";
import { Icon } from "@/components/common/Icon";
import { AccessibilitySettings } from "@/features/accessibility-settings";
import { BodyMap } from "@/features/body-map/BodyMap";
import { Composer } from "@/features/communication/Composer";
import { Home } from "@/features/communication/Home";
import { Library } from "@/features/communication/Library";
import { Mine } from "@/features/communication/Mine";
import { Preferences } from "@/features/communication/Preferences";
import { Welcome } from "@/features/communication/Welcome";
import { Captions } from "@/features/captions/Captions";
import { Hospital } from "@/features/hospital/Hospital";
import { Presentation } from "@/features/hospital/Presentation";
import { Reception } from "@/features/hospital/Reception";
import { LsmPage } from "@/features/lsm/LsmPage";
import { Pictograms } from "@/features/pictograms/Pictograms";
import { Exit } from "@/features/privacy/Exit";
import { Privacy } from "@/features/privacy/Privacy";
import { AudioScreen } from "@/features/speech/AudioScreen";
import { usePwa } from "@/hooks/usePwa";
import type { RouteId } from "@/types";
import { usePreferences } from "./providers/PreferencesProvider";
import { useSession } from "./providers/SessionProvider";
import { ROUTES } from "./routes/routes";
import { useHashRoute } from "./routes/useHashRoute";

const NO_HINT: RouteId[] = ["welcome", "preferences", "home", "settings"];

function hintText(route: RouteId): string {
  if (route === "hospital") return "comunicación durante la atención";
  if (route === "mine") return "Mi comunicación";
  return "una herramienta de comunicación";
}

export default function App() {
  const [route, go] = useHashRoute();
  const { accessibility } = usePreferences();
  const { presenting, closePresentation } = useSession();
  const pwa = usePwa();
  const mainRef = useRef<HTMLDivElement>(null);

  // Al cambiar de pantalla: título accesible, vista ampliada cerrada, desplazamiento arriba y foco en el contenido.
  useEffect(() => {
    document.title = `${ROUTES[route].title} · VOZ PRESENTE`;
    closePresentation();
    window.scrollTo({ top: 0, behavior: accessibility.motion ? "auto" : "smooth" });
    mainRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route]);

  return (
    <div className="app">
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); mainRef.current?.focus(); }}>Saltar al contenido</a>
      <Header route={route} go={go} />
      <StatusNotices pwa={pwa} />
      {accessibility.steps && !NO_HINT.includes(route) && (
        <div className="step-hint"><Icon name="info" size={15} />Estás en <b>{hintText(route)}</b>. Puedes volver en cualquier momento.</div>
      )}
      <div id="main" ref={mainRef} tabIndex={-1} className="main">
        {route === "welcome" && <Welcome go={go} />}
        {route === "preferences" && <Preferences go={go} />}
        {route === "home" && <Home go={go} />}
        {route === "mine" && <Mine go={go} />}
        {route === "library" && <Library go={go} />}
        {route === "composer" && <Composer go={go} />}
        {route === "audio" && <AudioScreen go={go} />}
        {route === "pictograms" && <Pictograms go={go} />}
        {route === "body" && <BodyMap go={go} />}
        {route === "hospital" && <Hospital go={go} />}
        {route === "captions" && <Captions go={go} />}
        {route === "reception" && <Reception go={go} />}
        {route === "lsm" && <LsmPage go={go} />}
        {route === "settings" && <AccessibilitySettings go={go} />}
        {route === "privacy" && <Privacy go={go} />}
        {route === "exit" && <Exit go={go} />}
      </div>
      {route !== "welcome" && <Footer go={go} />}
      {presenting && <Presentation go={go} />}
    </div>
  );
}
