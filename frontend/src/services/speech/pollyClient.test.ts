import { afterEach, describe, expect, it, vi } from "vitest";
import { speakWithPolly } from "./pollyClient";

afterEach(() => vi.unstubAllEnvs());

describe("speakWithPolly", () => {
  it("sin API configurada devuelve false sin llamar a la red", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "");
    const f = vi.fn();
    expect(await speakWithPolly("Sí", f as never)).toBe(false);
    expect(f).not.toHaveBeenCalled();
  });
  it("reproduce el audio devuelto por la API", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.test");
    const play = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("Audio", class { play = play; pause = vi.fn(); });
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ audioBase64: "AAAA", mimeType: "audio/mpeg" }) });
    expect(await speakWithPolly("Sí", f as never)).toBe(true);
    expect(f.mock.calls[0][0]).toBe("https://api.test/speech/synthesize");
    expect(play).toHaveBeenCalled();
  });
  it("si la API falla devuelve false (respaldo local)", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.test");
    expect(await speakWithPolly("Sí", vi.fn().mockResolvedValue({ ok: false }) as never)).toBe(false);
    expect(await speakWithPolly("Sí", vi.fn().mockRejectedValue(new Error("x")) as never)).toBe(false);
  });
});
