"use client";
import { getSettings } from "./game/store";
import { course } from "@/content/course.config";
import { ui } from "@/content/ui";

/** Thin wrapper over the browser's built-in speech synthesis (works on iOS, Android, Windows, macOS). */
export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
export function speak(text: string, onEnd?: () => void, lang: string = course.voice) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const clean = text.replace(/\s+/g, " ").replace(/[★♥🔥⏱✔✖▶↻→←]/g, "").trim();
  // Chrome stops long utterances, so speak sentence-sized chunks.
  const chunks = clean.match(/[^.!?。！？।؟]+[.!?。！？।؟]*/g) || [clean];
  const voices = synth.getVoices();
  const norm = (l: string) => l.toLowerCase().replace("_", "-");
  const exact = voices.filter((v) => norm(v.lang) === norm(lang));
  const near = voices.filter((v) => norm(v.lang).split("-")[0] === norm(lang).split("-")[0]);
  const good = /natural|google|samantha|aria|jenny|premium|enhanced/i;
  const voice = exact.find((v) => good.test(v.name)) || exact[0] || near.find((v) => good.test(v.name)) || near[0];
  chunks.forEach((c, i) => {
    const u = new SpeechSynthesisUtterance(c.trim());
    if (voice) u.voice = voice;
    u.lang = lang;
    u.rate = getSettings().voiceRate;
    if (i === chunks.length - 1 && onEnd) u.onend = onEnd;
    synth.speak(u);
  });
}
export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel();
}
/** Visible text of an element, skipping things marked aria-hidden or data-noread. */
export function readableText(el: Element | null): string {
  if (!el) return "";
  const clone = el.cloneNode(true) as Element;
  clone.querySelectorAll("[aria-hidden='true'],[data-noread],script,style").forEach((n) => n.remove());
  clone.querySelectorAll("pre").forEach((n) => { n.textContent = ` ${ui.voice.codeExample} `; });
  return (clone as HTMLElement).innerText || clone.textContent || "";
}
