import { useState } from "react";
import { useSession } from "@/app/providers/SessionProvider";
import { Back } from "@/components/common/Back";
import { Button } from "@/components/common/Button";
import { Icon } from "@/components/common/Icon";
import type { RouteId } from "@/types";
import { MESSAGE_CATEGORIES, messagesByCategory, type MessageCategoryId } from "./data/messages";

export function Library({ go }: { go: (r: RouteId) => void }) {
  const { setMessage } = useSession();
  const [category, setCategory] = useState<MessageCategoryId | "all">("all");
  const messages = messagesByCategory(category);
  const label = category === "all" ? "todas las categorías" : MESSAGE_CATEGORIES.find((c) => c.id === category)?.label;
  return (
    <main className="page">
      <Back go={go} to="mine" />
      <div className="title-row">
        <div className="title-block">
          <p className="eyebrow">Biblioteca</p>
          <h1>Mensajes rápidos</h1>
          <p>Selecciona una frase para prepararla.</p>
        </div>
        <Button variant="secondary" icon="edit" onClick={() => go("composer")}>Escribir otro mensaje</Button>
      </div>
      <div className="category-tabs" role="group" aria-label="Filtrar mensajes por categoría">
        {[{ id: "all" as const, label: "Todas" }, ...MESSAGE_CATEGORIES].map((c) => (
          <button type="button" key={c.id} aria-pressed={category === c.id} className={category === c.id ? "active" : ""} onClick={() => setCategory(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">{messages.length} mensajes en {label}.</p>
      <div className="message-grid">
        {messages.map((m) => (
          <button type="button" key={m.id} onClick={() => { setMessage(m.text, "library"); go("composer"); }}>
            <Icon name="message" size={19} /><span>{m.text}</span><Icon name="chevron" size={17} />
          </button>
        ))}
      </div>
    </main>
  );
}
