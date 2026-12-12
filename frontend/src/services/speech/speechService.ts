/**
 * Síntesis de voz (texto → audio) mediante Web Speech API del navegador.
 * NO es captura de voz: no usa micrófono ni reconocimiento de voz.
 */
export function isSpeechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

export function pickSpanishVoice(voices: Pick<SpeechSynthesisVoice, "lang" | "name">[]): (typeof voices)[number] | null {
  const norm = (l: string) => l.toLowerCase().replace("_", "-");
  return (
    voices.find((v) => norm(v.lang) === "es-mx") ??
    voices.find((v) => norm(v.lang) === "es-us") ??
    voices.find((v) => norm(v.lang).startsWith("es")) ??
    null
  );
}

export interface SpeakOptions {
  rate: number;
  onEnd: () => void;
  onError: () => void;
}

export function speak(text: string, { rate, onEnd, onError }: SpeakOptions): void {
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickSpanishVoice(synth.getVoices());
  utterance.lang = voice?.lang ?? "es-MX";
  if (voice) utterance.voice = voice as SpeechSynthesisVoice;
  utterance.rate = rate;
  utterance.onend = onEnd;
  utterance.onerror = onError;
  synth.speak(utterance);
}

export function stopSpeech(): void {
  if (isSpeechAvailable()) window.speechSynthesis.cancel();
}
