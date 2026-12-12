/** Codec mínimo de "AWS event stream" (binario) para Amazon Transcribe Streaming por WebSocket. */
const TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const enc = new TextEncoder();
const dec = new TextDecoder();

function header(name: string, value: string): Uint8Array {
  const n = enc.encode(name);
  const v = enc.encode(value);
  const out = new Uint8Array(1 + n.length + 1 + 2 + v.length);
  const dv = new DataView(out.buffer);
  out[0] = n.length;
  out.set(n, 1);
  out[1 + n.length] = 7; // tipo string
  dv.setUint16(2 + n.length, v.length);
  out.set(v, 4 + n.length);
  return out;
}

/** Codifica un evento de audio (PCM16 little-endian, 16 kHz). Un payload vacío cierra el flujo. */
export function encodeAudioEvent(payload: Uint8Array): Uint8Array {
  const headers = [
    header(":content-type", "application/octet-stream"),
    header(":event-type", "AudioEvent"),
    header(":message-type", "event"),
  ];
  const headersLen = headers.reduce((s, h) => s + h.length, 0);
  const total = 12 + headersLen + payload.length + 4;
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, total);
  dv.setUint32(4, headersLen);
  dv.setUint32(8, crc32(out.subarray(0, 8)));
  let o = 12;
  for (const h of headers) { out.set(h, o); o += h.length; }
  out.set(payload, o);
  dv.setUint32(total - 4, crc32(out.subarray(0, total - 4)));
  return out;
}

export interface DecodedMessage {
  headers: Record<string, string>;
  payload: Uint8Array;
}

export function decodeMessage(data: Uint8Array): DecodedMessage {
  const dv = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const total = dv.getUint32(0);
  const headersLen = dv.getUint32(4);
  if (total !== data.length) throw new Error("longitud de mensaje inválida");
  if (crc32(data.subarray(0, 8)) !== dv.getUint32(8)) throw new Error("CRC de prelude inválido");
  if (crc32(data.subarray(0, total - 4)) !== dv.getUint32(total - 4)) throw new Error("CRC de mensaje inválido");
  const headers: Record<string, string> = {};
  let o = 12;
  const end = 12 + headersLen;
  while (o < end) {
    const nl = data[o++];
    const name = dec.decode(data.subarray(o, o + nl)); o += nl;
    const type = data[o++];
    if (type !== 7) throw new Error("tipo de encabezado no soportado");
    const vl = dv.getUint16(o); o += 2;
    headers[name] = dec.decode(data.subarray(o, o + vl)); o += vl;
  }
  return { headers, payload: data.subarray(end, total - 4) };
}

export interface TranscriptUpdate { text: string; partial: boolean }

/** Extrae el texto de un mensaje de Transcribe. Devuelve null si no es transcripción; lanza si es una excepción del servicio. */
export function parseTranscriptMessage(msg: DecodedMessage): TranscriptUpdate | null {
  if (msg.headers[":message-type"] === "exception") {
    throw new Error(msg.headers[":exception-type"] || "exception");
  }
  const json = JSON.parse(dec.decode(msg.payload)) as {
    Transcript?: { Results?: { IsPartial?: boolean; Alternatives?: { Transcript?: string }[] }[] };
  };
  const r = json.Transcript?.Results?.[0];
  const text = r?.Alternatives?.[0]?.Transcript;
  if (!r || typeof text !== "string" || !text.trim()) return null;
  return { text: text.trim(), partial: r.IsPartial !== false };
}

/** Remuestrea Float32 (cualquier tasa) a PCM16 LE a 16 kHz. */
export function toPcm16(input: Float32Array, inputRate: number, outRate = 16000): Uint8Array {
  const ratio = inputRate / outRate;
  const len = Math.floor(input.length / ratio);
  const out = new Uint8Array(len * 2);
  const dv = new DataView(out.buffer);
  for (let i = 0; i < len; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0, n = 0;
    for (let j = start; j < end; j++) { sum += input[j]; n++; }
    const s = Math.max(-1, Math.min(1, n ? sum / n : input[start] ?? 0));
    dv.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return out;
}
