/**
 * Speech synthesis for the blind mode.
 *
 * The portal must stay usable for people who have no screen reader installed,
 * so the voice guide is a thin, defensive wrapper around the Web Speech API.
 * It never throws and never queues: every action replaces the previous
 * utterance, and an unsupported browser simply returns false.
 */

export const speechSupported = (): boolean =>
  typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

const localeFor = (lang: string): string =>
  lang === "tj" ? "tg-TJ" : lang === "en" ? "en-US" : "ru-RU";

export const speakText = (text: string, lang: string): boolean => {
  if (!speechSupported() || !text.trim()) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const locale = localeFor(lang);
    utterance.lang = locale;
    utterance.rate = 0.95;
    utterance.pitch = 1;
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(locale.slice(0, 2).toLowerCase()));
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
};

export const stopSpeech = (): void => {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
};
