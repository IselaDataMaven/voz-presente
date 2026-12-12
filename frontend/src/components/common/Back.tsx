import type { RouteId } from "@/types";
import { Icon } from "./Icon";

export function Back({ go, to = "home", label = "Volver" }: { go: (r: RouteId) => void; to?: RouteId; label?: string }) {
  return (
    <button type="button" className="back" onClick={() => go(to)}>
      <Icon name="back" size={18} />
      {label}
    </button>
  );
}
