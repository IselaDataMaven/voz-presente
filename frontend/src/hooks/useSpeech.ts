import { useCallback, useEffect, useState } from "react";
import { isSpeechAvailable, pickSpanishVoice, speak, stopSpeech } from "@/services/speech/speechService";

export type SpeechState = "idle" | "playing" | "paused" | "unavailable";

/** Reproducción bajo demanda. Nunca inicia por sí sola. El texto siempre debe permanecer visible. */
export function useSpeech(message: string, rate: number) {
  const [state, setState] = useState<SpeechState>("idle");
  const [hasSpanishVoice, setHasSpanishVoice] = useState(true);
  const available = isSpeechAvailable();

  useEffect(() => {
    if (!available) return;
    const check = () => setHasSpanishVoice(pickSpanishVoice(window.speechSynthesis.getVoices()) !== null || window.speechSynthesis.getVoices().length === 0);
    check();
    window.speechSynthesis.addEventListener?.("voiceschanged", check);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", check);
  }, [available]);

  const stop = useCallback(() => {
    stopSpeech();
    setState((s) => (s === "unavailable" ? s : "idle"));
  }, []);

  const play = useCallback(() => {
    if (!available || !message.trim()) {
      setState("unavailable");
      return;
    }
    speak(message, { rate, onEnd: () => setState("idle"), onError: () => setState("idle") });
    setState("playing");
  }, [available, message, rate]);

  const pause = useCallback(() => {
    window.speechSynthesis?.pause();
    setState("paused");
  }, []);

  const resume = useCallback(() => {
    window.speechSynthesis?.resume();
    setState("playing");
  }, []);

  const toggle = useCallback(() => {
    if (state === "playing") pause();
    else if (state === "paused") resume();
    else play();
  }, [state, pause, resume, play]);

  useEffect(() => () => stopSpeech(), []);
  // Si cambia el mensaje durante la reproducción, se detiene para no leer texto desactualizado.
  useEffect(() => {
    stopSpeech();
    setState((s) => (s === "unavailable" ? s : "idle"));
  }, [message]);

  return { state, available, hasSpanishVoice, play, pause, resume, stop, toggle };
}
