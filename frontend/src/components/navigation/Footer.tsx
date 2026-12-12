import { Brand } from "@/components/common/Brand";
import type { RouteId } from "@/types";

export function Footer({ go }: { go: (r: RouteId) => void }) {
  return (
    <footer>
      <Brand compact />
      <span>Comunicación accesible y local</span>
      <button type="button" onClick={() => go("privacy")}>Privacidad e información</button>
      <button type="button" onClick={() => go("exit")}>Finalizar</button>
    </footer>
  );
}
