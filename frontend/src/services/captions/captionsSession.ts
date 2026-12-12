import { apiBaseUrl } from "@/services/api/simplifyClient";
import { decodeMessage, encodeAudioEvent, parseTranscriptMessage, toPcm16 } from "./eventStream";

export type CaptionEngine = "aws" | "browser";
export interface CaptionHandlers {
  onText: (text: string, partial: boolean) => void;
  onError: (reason: "mic-denied" | "service" | "unsupported" | "network") => void;
  onEnd: () => void;
}
export interface CaptionSession { stop: () => void }

type SR = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null };

function speechRecognitionCtor(): (new () => SR) | null {
  const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
export const isBrowserCaptionAvailable = () => typeof window !== "undefined" && speechRecognitionCtor() !== null;
export const isAwsCaptionConfigured = () => apiBaseUrl() !== "";

/** Subtítulos con Amazon Transcribe Streaming (audio → WebSocket firmado por la Lambda). */
export async function startAwsCaptions(h: CaptionHandlers, fetchImpl: typeof fetch = fetch): Promise<CaptionSession> {
  let url: string;
  try {
    const r = await fetchImpl(`${apiBaseUrl()}/transcribe/presign`, { cache: "no-store", credentials: "omit" });
    if (!r.ok) throw new Error("presign");
    url = ((await r.json()) as { url: string }).url;
  } catch { h.onError("service"); throw new Error("presign"); }

  let stream: MediaStream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { h.onError("mic-denied"); throw new Error("mic"); }

  const ws = new WebSocket(url);
  ws.binaryType = "arraybuffer";
  const ctx = new AudioContext();
  const source = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  let closed = false;

  const cleanup = () => {
    if (closed) return; closed = true;
    try { proc.disconnect(); source.disconnect(); } catch { /* noop */ }
    stream.getTracks().forEach((t) => t.stop());
    void ctx.close().catch(() => undefined);
    h.onEnd();
  };
  proc.onaudioprocess = (e) => {
    if (ws.readyState !== WebSocket.OPEN) return;
    const pcm = toPcm16(e.inputBuffer.getChannelData(0), ctx.sampleRate);
    if (pcm.length) ws.send(encodeAudioEvent(pcm));
  };
  ws.onopen = () => { source.connect(proc); proc.connect(ctx.destination); };
  ws.onmessage = (ev) => {
    try {
      const u = parseTranscriptMessage(decodeMessage(new Uint8Array(ev.data as ArrayBuffer)));
      if (u) h.onText(u.text, u.partial);
    } catch { h.onError("service"); ws.close(); }
  };
  ws.onerror = () => h.onError("network");
  ws.onclose = cleanup;
  return {
    stop() {
      if (ws.readyState === WebSocket.OPEN) { try { ws.send(encodeAudioEvent(new Uint8Array(0))); } catch { /* noop */ } }
      ws.close(); cleanup();
    },
  };
}

/** Respaldo: reconocimiento del navegador (en Chrome el audio lo procesa el servicio del navegador). */
export function startBrowserCaptions(h: CaptionHandlers): CaptionSession {
  const Ctor = speechRecognitionCtor();
  if (!Ctor) { h.onError("unsupported"); throw new Error("unsupported"); }
  const rec = new Ctor();
  rec.lang = "es-MX"; rec.continuous = true; rec.interimResults = true;
  let wanted = true;
  rec.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      h.onText(String(r[0].transcript).trim(), !r.isFinal);
    }
  };
  rec.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed") { wanted = false; h.onError("mic-denied"); } };
  rec.onend = () => { if (wanted) { try { rec.start(); return; } catch { /* noop */ } } h.onEnd(); };
  rec.start();
  return { stop() { wanted = false; rec.stop(); } };
}
