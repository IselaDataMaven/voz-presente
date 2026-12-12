import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import App from "@/app/App";
import { PreferencesProvider } from "@/app/providers/PreferencesProvider";
import { SessionProvider } from "@/app/providers/SessionProvider";
import { PREFERENCES_KEY } from "@/services/storage/preferencesStorage";

function setup(hash = "#/inicio") {
  window.location.hash = hash;
  return render(<PreferencesProvider><SessionProvider><App /></SessionProvider></PreferencesProvider>);
}
const mount = (hash?: string) => { const r = setup(hash); return { user: userEvent.setup(), ...r }; };

beforeEach(() => { localStorage.clear(); document.documentElement.className = ""; window.scrollTo = (() => {}) as never; });

describe("navegación", () => {
  it("Inicio ofrece las dos secciones y navega a ambas", async () => {
    const { user } = mount();
    expect(screen.getByRole("heading", { name: "¿Qué necesitas hacer?" })).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: /Mi comunicación/ })[0]);
    expect(await screen.findByRole("heading", { name: "¿Cómo quieres comunicarte?" })).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: /Estoy recibiendo atención/ })[0]);
    expect(await screen.findByRole("heading", { name: "¿Qué necesitas comunicar?" })).toBeInTheDocument();
  });
  it("ruta desconocida lleva a Inicio", () => {
    mount("#/algo-raro");
    expect(screen.getByRole("heading", { name: "¿Qué necesitas hacer?" })).toBeInTheDocument();
  });
  it.each([
    ["#/mensajes-rapidos", "Mensajes rápidos"], ["#/escribir", "Escribe tu mensaje"], ["#/audio", "Escuchar un mensaje"],
    ["#/pictogramas", "Comunicación con pictogramas"], ["#/dolor-o-molestia", "Señala dónde sientes molestia"],
    ["#/lengua-de-senas-mexicana", "Lengua de Señas Mexicana"], ["#/accesibilidad", "Accesibilidad y apariencia"],
    ["#/privacidad", "Tu comunicación te pertenece"], ["#/finalizar", "¿Quieres terminar esta sesión?"],
    ["#/recepcion-demostracion", "Mensaje de la persona"], ["#/preferencias", "¿Cómo prefieres comunicarte?"],
  ])("renderiza %s", (hash, title) => {
    mount(hash);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
  });
});

describe("atención", () => {
  it("elegir, mostrar en pantalla completa y ver recepción local", async () => {
    const { user } = mount("#/estoy-recibiendo-atencion");
    const show = screen.getByRole("button", { name: /Mostrar en pantalla completa/ });
    expect(show).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /Necesito tiempo para responder/ }));
    await user.click(show);
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Necesito tiempo para responder.")).toBeInTheDocument();
    expect(within(dialog).getByText(/No se envió ninguna alerta/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: /Ver recepción local/ }));
    expect(await screen.findByText("Mensaje mostrado en este dispositivo")).toBeInTheDocument();
    expect(screen.getByText(/Solicitud de tiempo para responder/)).toBeInTheDocument();
  });
  it("Escape cierra la vista ampliada", async () => {
    const { user } = mount("#/estoy-recibiendo-atencion");
    await user.click(screen.getByRole("button", { name: "Sí." }));
    await user.click(screen.getByRole("button", { name: /Mostrar en pantalla completa/ }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
  it("la recepción no inventa un mensaje si nada se mostró", () => {
    mount("#/recepcion-demostracion");
    expect(screen.getByText(/Todavía no se ha mostrado ningún mensaje/)).toBeInTheDocument();
    expect(screen.getAllByText(/Pendiente/).length).toBe(3);
  });
});

describe("mensajes y herramientas", () => {
  it("la biblioteca filtra por categoría", async () => {
    const { user } = mount("#/mensajes-rapidos");
    await user.click(screen.getByRole("button", { name: "Comodidad" }));
    expect(screen.getByText("Tengo frío.")).toBeInTheDocument();
    expect(screen.queryByText("Necesito agua, por favor.")).not.toBeInTheDocument();
  });
  it("elegir un mensaje lo prepara en el compositor", async () => {
    const { user } = mount("#/mensajes-rapidos");
    await user.click(screen.getByRole("button", { name: "Tengo hambre." }));
    expect(await screen.findByLabelText("Tu mensaje")).toHaveValue("Tengo hambre.");
  });
  it("simplificación aparece no disponible sin servicio y no bloquea", async () => {
    const { user } = mount("#/escribir");
    await user.type(screen.getByLabelText("Tu mensaje"), "hola");
    expect(screen.getByRole("button", { name: /Pedir versión simplificada/ })).toBeDisabled();
    expect(screen.getByText(/No disponible en esta demostración/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Mostrar en grande/ })).toBeEnabled();
  });
  it("pictogramas arman la frase", async () => {
    const { user } = mount("#/pictogramas");
    await user.click(screen.getByRole("button", { name: "Agua" }));
    await user.click(screen.getByRole("button", { name: "Baño" }));
    expect(screen.getByText("Necesito comunicar: agua, baño.")).toBeInTheDocument();
  });
  it("mapa corporal: en vista frontal el lado izquierdo de pantalla es el brazo derecho", async () => {
    const { user } = mount("#/dolor-o-molestia");
    await user.click(screen.getAllByRole("button", { name: "Brazo derecho" })[0]);
    await user.click(screen.getByRole("button", { name: "Intensidad 4 de 5" }));
    expect(screen.getByText("Tengo una molestia en el brazo derecho, con intensidad 4 de 5.")).toBeInTheDocument();
  });
});

describe("LSM", () => {
  it("muestra estado no disponible y ningún video", () => {
    mount("#/lengua-de-senas-mexicana");
    expect(screen.getByText("Video validado no disponible")).toBeInTheDocument();
    expect(document.querySelector("video")).toBeNull();
    expect(screen.getByText(/Aún no hay recursos con video validado/)).toBeInTheDocument();
    screen.getAllByText("No disponible").forEach((el) => expect(el).toBeInTheDocument());
  });
});

describe("temas y accesibilidad", () => {
  it("cambia entre los tres temas y se persiste", async () => {
    const { user } = mount("#/accesibilidad");
    const html = document.documentElement;
    await user.click(screen.getByRole("button", { name: /Oscuro/ }));
    expect(html).toHaveClass("theme-dark");
    await user.click(screen.getByRole("button", { name: /Baja estimulación/ }));
    expect(html).toHaveClass("theme-calm");
    await user.click(screen.getAllByRole("button", { name: /^Claro/ })[0]);
    expect(html).toHaveClass("theme-light");
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY)!).theme).toBe("light");
  });
  it("texto grande y contraste alto modifican la interfaz", async () => {
    const { user } = mount("#/accesibilidad");
    await user.click(screen.getByRole("button", { name: /Muy grande/ }));
    await user.click(screen.getByRole("switch", { name: /Contraste alto/ }));
    expect(document.documentElement).toHaveClass("text-xlarge", "high-contrast");
  });
  it("los mensajes nunca se guardan en el almacenamiento", async () => {
    const { user } = mount("#/escribir");
    await user.type(screen.getByLabelText("Tu mensaje"), "dato privado");
    expect(JSON.stringify({ ...localStorage })).not.toContain("dato privado");
    expect(JSON.stringify({ ...sessionStorage })).not.toContain("dato privado");
  });
  it("finalizar borra el mensaje de la sesión", async () => {
    const { user } = mount("#/escribir");
    await user.type(screen.getByLabelText("Tu mensaje"), "borrar");
    window.location.hash = "#/finalizar";
    await user.click(await screen.findByRole("button", { name: /Finalizar y borrar mensajes/ }));
    window.location.hash = "#/escribir";
    expect(await screen.findByLabelText("Tu mensaje")).toHaveValue("");
  });
});
