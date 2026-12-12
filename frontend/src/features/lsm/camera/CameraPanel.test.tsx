import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PreferencesProvider } from "@/app/providers/PreferencesProvider";
import { CameraPanel } from "./CameraPanel";

const wrap = () => render(<PreferencesProvider><CameraPanel /></PreferencesProvider>);

function fakeCamera() {
  const stop = vi.fn();
  const getUserMedia = vi.fn().mockResolvedValue({ getTracks: () => [{ stop }, { stop }] });
  Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia }, configurable: true });
  return { stop, getUserMedia };
}
afterEach(() => { vi.restoreAllMocks(); });

describe("CameraPanel", () => {
  it("no pide la cámara hasta que la persona acepta", async () => {
    const { getUserMedia } = fakeCamera();
    wrap();
    await userEvent.click(screen.getByRole("button", { name: /Activar cámara para comunicación LSM/ }));
    expect(screen.getByText(/no se graba, no se guarda y no sale de este dispositivo/i)).toBeInTheDocument();
    expect(getUserMedia).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("activa, muestra 'Cámara activa' y al apagar detiene TODAS las pistas", async () => {
    const { getUserMedia, stop } = fakeCamera();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, headers: new Headers() }));
    wrap();
    await userEvent.click(screen.getByRole("button", { name: /Activar cámara para comunicación LSM/ }));
    await userEvent.click(screen.getByRole("button", { name: "Aceptar y activar" }));
    expect(await screen.findByText("Cámara activa")).toBeInTheDocument();
    expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: false }));
    await userEvent.click(screen.getByRole("button", { name: /Apagar cámara/ }));
    expect(stop).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("Cámara activa")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Activar cámara/ })).toBeInTheDocument();
  });

  it("sin modelo local avisa claro y la cámara sigue funcionando", async () => {
    fakeCamera();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, headers: new Headers() }));
    wrap();
    await userEvent.click(screen.getByRole("button", { name: /Activar cámara para comunicación LSM/ }));
    await userEvent.click(screen.getByRole("button", { name: "Aceptar y activar" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(/falta el archivo del modelo local/));
    expect(screen.getByText("Cámara activa")).toBeInTheDocument();
  });

  it("permiso denegado muestra un mensaje y no deja la cámara activa", async () => {
    Object.defineProperty(navigator, "mediaDevices", { value: { getUserMedia: vi.fn().mockRejectedValue(new Error("denied")) }, configurable: true });
    wrap();
    await userEvent.click(screen.getByRole("button", { name: /Activar cámara para comunicación LSM/ }));
    await userEvent.click(screen.getByRole("button", { name: "Aceptar y activar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/No se pudo usar la cámara/);
  });
});
