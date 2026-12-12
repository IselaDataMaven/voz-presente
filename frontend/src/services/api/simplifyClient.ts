/**
 * Cliente de la función OPCIONAL de simplificación de texto (Amazon Bedrock vía API Gateway + Lambda).
 * - Solo se invoca tras una solicitud y consentimiento explícitos de la persona.
 * - Solo recibe texto escrito por la persona (nunca mapa corporal ni mensajes de atención).
 * - La aplicación funciona por completo sin este servicio.
 */
export const MAX_SIMPLIFY_CHARS = 500;

export type SimplifyResult =
  | { status: "ok"; original: string; proposal: string }
  | { status: "unavailable"; reason: "not-configured" | "offline" | "service-not-configured" }
  | { status: "error"; reason: "too-long" | "empty" | "rate-limited" | "network" | "server" };

export function apiBaseUrl(): string {
  const url = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? "";
  return url.replace(/\/+$/, "");
}

export function isApiConfigured(): boolean {
  return apiBaseUrl() !== "";
}

export interface SimplifyDeps {
  fetchImpl?: typeof fetch;
  baseUrl?: string;
  online?: boolean;
  signal?: AbortSignal;
}

export async function simplifyText(text: string, deps: SimplifyDeps = {}): Promise<SimplifyResult> {
  const base = (deps.baseUrl ?? apiBaseUrl()).replace(/\/+$/, "");
  const online = deps.online ?? (typeof navigator === "undefined" ? true : navigator.onLine);
  const trimmed = text.trim();
  if (!base) return { status: "unavailable", reason: "not-configured" };
  if (!online) return { status: "unavailable", reason: "offline" };
  if (!trimmed) return { status: "error", reason: "empty" };
  if (trimmed.length > MAX_SIMPLIFY_CHARS) return { status: "error", reason: "too-long" };

  try {
    const res = await (deps.fetchImpl ?? fetch)(`${base}/messages/simplify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // `consent: true` solo se envía porque la interfaz lo solicitó de forma explícita antes de llamar.
      body: JSON.stringify({ text: trimmed, consent: true }),
      signal: deps.signal,
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    if (res.status === 503) return { status: "unavailable", reason: "service-not-configured" };
    if (res.status === 429) return { status: "error", reason: "rate-limited" };
    if (!res.ok) return { status: "error", reason: "server" };
    const data = (await res.json()) as { status?: string; proposal?: unknown };
    if (data.status === "ok" && typeof data.proposal === "string" && data.proposal.trim()) {
      return { status: "ok", original: trimmed, proposal: data.proposal.trim() };
    }
    return { status: "error", reason: "server" };
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    return { status: "error", reason: "network" };
  }
}
