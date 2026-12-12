import { apiBaseUrl } from "@/services/api/simplifyClient";

let current: HTMLAudioElement | null = null;

export function stopPolly() {
  if (current) { current.pause(); current = null; }
}

/** Voz natural con Amazon Polly (es-MX) vía la API. Devuelve false si no hay API o falla: el llamador usa la voz local. */
export async function speakWithPolly(text: string, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const base = apiBaseUrl();
  if (!base || !text.trim()) return false;
  try {
    const r = await fetchImpl(`${base}/speech/synthesize`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }),
      cache: "no-store", credentials: "omit",
    });
    if (!r.ok) return false;
    const { audioBase64, mimeType } = (await r.json()) as { audioBase64?: string; mimeType?: string };
    if (!audioBase64) return false;
    stopPolly();
    const audio = new Audio(`data:${mimeType ?? "audio/mpeg"};base64,${audioBase64}`);
    current = audio;
    await audio.play();
    return true;
  } catch { return false; }
}
