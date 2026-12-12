import { describe, expect, it } from "vitest";
import { crc32, decodeMessage, encodeAudioEvent, parseTranscriptMessage, toPcm16 } from "./eventStream";

describe("event stream", () => {
  it("crc32 conocido", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });
  it("codifica y decodifica un AudioEvent con CRC válidos", () => {
    const payload = new Uint8Array([1, 2, 3, 4]);
    const m = decodeMessage(encodeAudioEvent(payload));
    expect(m.headers[":event-type"]).toBe("AudioEvent");
    expect(m.headers[":message-type"]).toBe("event");
    expect(Array.from(m.payload)).toEqual([1, 2, 3, 4]);
  });
  it("evento vacío (cierre) es válido", () => {
    expect(decodeMessage(encodeAudioEvent(new Uint8Array(0))).payload.length).toBe(0);
  });
  it("detecta corrupción", () => {
    const b = encodeAudioEvent(new Uint8Array([9, 9]));
    b[b.length - 6] ^= 0xff;
    expect(() => decodeMessage(b)).toThrow();
  });
  it("extrae transcripción parcial y final", () => {
    const mk = (partial: boolean, t: string) => ({
      headers: { ":message-type": "event" },
      payload: new TextEncoder().encode(JSON.stringify({ Transcript: { Results: [{ IsPartial: partial, Alternatives: [{ Transcript: t }] }] } })),
    });
    expect(parseTranscriptMessage(mk(true, "hola"))).toEqual({ text: "hola", partial: true });
    expect(parseTranscriptMessage(mk(false, "hola doctor"))).toEqual({ text: "hola doctor", partial: false });
    expect(parseTranscriptMessage({ headers: {}, payload: new TextEncoder().encode('{"Transcript":{"Results":[]}}') })).toBeNull();
  });
  it("excepciones del servicio se propagan", () => {
    expect(() => parseTranscriptMessage({ headers: { ":message-type": "exception", ":exception-type": "BadRequestException" }, payload: new Uint8Array() })).toThrow("BadRequestException");
  });
  it("remuestrea 48k → 16k", () => {
    expect(toPcm16(new Float32Array(4800), 48000).length).toBe(1600 * 2);
  });
});
