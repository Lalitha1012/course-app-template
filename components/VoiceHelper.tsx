"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { course } from "@/content/course.config";
import { ui } from "@/content/ui";
import { canSpeak, readableText, speak, stopSpeaking } from "./voice";
import { setSetting, useSettings } from "./game/store";

type Rec = { start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; continuous: boolean; lang: string; interimResults: boolean };

/** True if the phrase contains the word. Whole words only, except in scripts written without spaces. */
function heardWord(phrase: string, word: string) {
  const p = phrase.toLowerCase(), w = word.toLowerCase();
  if (/[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/.test(w)) return p.includes(w);
  return new RegExp(`(^|[^\\p{L}])${w}($|[^\\p{L}])`, "u").test(p);
}

/** Floating voice assistant: read page aloud + simple voice commands. */
export function VoiceHelper() {
  const router = useRouter();
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [supported, setSupported] = useState({ tts: false, stt: false });
  const recRef = useRef<Rec | null>(null);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    setSupported({ tts: canSpeak(), stt: !!(w.SpeechRecognition || w.webkitSpeechRecognition) });
    return () => stopSpeaking();
  }, []);

  const readPage = () => {
    const main = document.getElementById("main");
    setSpeaking(true);
    speak(readableText(main), () => setSpeaking(false));
  };
  const stop = () => { stopSpeaking(); setSpeaking(false); };
  const clickVoice = (key: string) => {
    const all = Array.from(document.querySelectorAll<HTMLElement>(`[data-voice="${key}"]`));
    // prefer the first one that is on screen (there can be several games on a page)
    const el = all.find((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; }) || all[0];
    if (el) { el.focus(); el.click(); return true; }
    return false;
  };

  const handle = (raw: string) => {
    const said = (k: keyof typeof ui.voice.commands) => ui.voice.commands[k].some((w) => heardWord(raw, w));
    setHeard(raw);
    if (said("next")) { if (!clickVoice("next")) speak(ui.voice.lastStep); }
    else if (said("back")) { if (!clickVoice("prev")) speak(ui.voice.firstStep); }
    else if (said("stop")) stop();
    else if (said("read")) readPage();
    else if (said("home")) router.push("/");
    else if (said("cheat")) { if (!clickVoice("cheatsheet")) router.push("/cheatsheets"); }
    else if (said("play")) { if (!clickVoice("play")) speak(ui.voice.noGame); }
    else if (said("help")) speak(ui.voice.help);
    else speak(ui.voice.unknown);
  };

  const listen = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!C) return;
    stopSpeaking();
    const r = new C();
    r.lang = course.voice; r.continuous = false; r.interimResults = false;
    r.onresult = (e) => handle(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r;
    setListening(true);
    r.start();
  };

  if (!supported.tts && !supported.stt) return null;

  return (
    <div className={`voice ${open ? "open" : ""}`} data-noread>
      {open && (
        <div className="voice-panel" role="dialog" aria-label={ui.voice.title}>
          <p className="voice-title">{ui.voice.title}</p>
          {supported.tts && (
            <div className="voice-row">
              {!speaking ? <button className="primary" onClick={readPage}>🔊 {ui.voice.read}</button> : <button className="primary danger" onClick={stop}>⏹ {ui.voice.stop}</button>}
            </div>
          )}
          {supported.stt ? (
            <div className="voice-row">
              <button className={`primary ${listening ? "listening" : ""}`} onClick={listen} aria-pressed={listening}>{listening ? `🎙 ${ui.voice.listening}` : `🎙 ${ui.voice.speak}`}</button>
              <small>{ui.voice.say}</small>
              {heard && <small aria-live="polite">{ui.voice.heard} &ldquo;{heard}&rdquo;</small>}
            </div>
          ) : <small>{ui.voice.unsupported}</small>}
          <label className="voice-rate">{ui.voice.speed}
            <input type="range" min={0.6} max={1.6} step={0.1} value={settings.voiceRate} onChange={(e) => setSetting("voiceRate", Number(e.target.value))} />
            <span>{settings.voiceRate.toFixed(1)}×</span>
          </label>
        </div>
      )}
      <button className="voice-fab" aria-expanded={open} aria-label={open ? ui.voice.close : ui.voice.open} onClick={() => setOpen(!open)}>{open ? "✕" : "🔊"}</button>
    </div>
  );
}
