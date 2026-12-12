import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";
import { PreferencesProvider } from "./app/providers/PreferencesProvider";
import { SessionProvider } from "./app/providers/SessionProvider";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PreferencesProvider>
      <SessionProvider>
        <App />
      </SessionProvider>
    </PreferencesProvider>
  </StrictMode>,
);
