"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Confetti } from "./Confetti";
import { ui } from "@/content/ui";
import { addXp, finishGame, noteStreak, useGame, useSettings } from "./store";
import { canSpeak, readableText, speak, stopSpeaking } from "../voice";

export type Scorer = {
  /** call on each answer; returns XP awarded */
  hit: () => number;
  miss: () => void;
  streak: number;
  score: number;
  mistakes: number;
};

/** Shared frame for every mini-game: title, XP, streak, timer and the win screen. */
export function GameShell({
  id, title, kind, instructions, total, children, timeLimit,
}: {
  id: string;
  title: string;
  kind: string;
  instructions: ReactNode;
  total: number;
  timeLimit?: number;
  children: (s: Scorer & { done: boolean; finish: () => void; timeLeft: number | null; restartKey: number }) => ReactNode;
}) {
  const game = useGame();
  const settings = useSettings();
  if (settings.noTimers) timeLimit = undefined;
  const boxRef = useRef<HTMLDivElement>(null);
  const [say, setSay] = useState("");
  const [talk, setTalk] = useState(false);
  const [ttsOk, setTtsOk] = useState(false);
  useEffect(() => { setTtsOk(canSpeak()); }, []);
  useEffect(() => { setTimeLeft(timeLimit ?? null); }, [timeLimit]);
  function readGame() {
    if (talk) { stopSpeaking(); setTalk(false); return; }
    setTalk(true);
    speak(readableText(boxRef.current), () => setTalk(false));
  }
  const best = game.games[id] || 0;
  const [started, setStarted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const [burst, setBurst] = useState(0);
  const [pop, setPop] = useState<{ n: number; k: number } | null>(null);
  const [restartKey, setRestartKey] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(timeLimit ?? null);
  const finished = useRef(false);

  useEffect(() => {
    if (!started || done || timeLimit == null) return;
    const t = setInterval(() => setTimeLeft((s) => (s == null ? s : Math.max(0, s - 1))), 1000);
    return () => clearInterval(t);
  }, [started, done, timeLimit]);
  useEffect(() => { if (timeLeft === 0 && !done) finish(); });

  const stars = mistakes === 0 && score >= total ? 3 : score >= Math.ceil(total * 0.6) ? 2 : 1;

  function hit() {
    const s = streak + 1;
    const n = s >= 5 ? 30 : s >= 3 ? 20 : 10;
    setStreak(s); setScore((x) => x + 1); noteStreak(s);
    addXp(n); setPop({ n, k: Date.now() });
    setSay(ui.game.correctXp(n, s));
    return n;
  }
  function miss() { setStreak(0); setMistakes((m) => m + 1); setSay(ui.game.notQuite); }
  function finish() {
    if (finished.current) return;
    finished.current = true;
    setDone(true);
    const st = mistakes === 0 && score >= total ? 3 : score >= Math.ceil(total * 0.6) ? 2 : 1;
    finishGame(id, st);
    setSay(ui.game.over(st));
    if (st >= 2 && !settings.reduceMotion) setBurst(Date.now());
  }
  function restart() {
    finished.current = false;
    setStreak(0); setScore(0); setMistakes(0); setDone(false); setTimeLeft(timeLimit ?? null);
    setRestartKey((k) => k + 1); setStarted(true);
  }

  return (
    <section className={`game ${done ? "is-done" : ""}`} ref={boxRef} aria-label={`${kind}: ${title}`}>
      <Confetti burst={burst} />
      <div className="game-top">
        <span className="game-kind">{kind}</span>
        <h3>{title}</h3>
        {ttsOk && <button className="speak-btn" data-noread onClick={readGame} aria-label={talk ? ui.game.stopReading : ui.game.read}>{talk ? "⏹" : "🔊"}</button>}
        <span className="game-best" aria-label={ui.game.best(best)}>{[1, 2, 3].map((i) => <b key={i} aria-hidden className={i <= best ? "on" : ""}>★</b>)}</span>
      </div>
      <p className="sr-only" aria-live="polite" data-noread>{say}</p>
      {!started ? (
        <div className="game-intro">
          <p>{instructions}</p>
          <button className="btn-play" data-voice="play" onClick={() => setStarted(true)}>▶ {ui.game.play}{timeLimit ? ` (${timeLimit}s)` : ""}</button>
        </div>
      ) : (
        <>
          <div className="hud" data-noread>
            <span className="hud-item">✔ {score}/{total}</span>
            <span className={`hud-item streak ${streak >= 3 ? "hot" : ""}`}>🔥 {streak}{streak >= 3 ? ` · ${streak >= 5 ? "x3" : "x2"} XP` : ""}</span>
            {mistakes > 0 && <span className="hud-item">✖ {mistakes}</span>}
            {timeLeft != null && <span className={`hud-item timer ${timeLeft <= 10 ? "low" : ""}`}>⏱ {timeLeft}s</span>}
            {pop && <span className="xp-pop" key={pop.k}>+{pop.n} XP</span>}
          </div>
          {done ? (
            <div className="win">
              <div className="win-stars">{[1, 2, 3].map((i) => <span key={i} className={i <= stars ? "on" : ""}>★</span>)}</div>
              <p className="win-title">{stars === 3 ? ui.game.perfect : stars === 2 ? ui.game.nice : ui.game.tryAgain}</p>
              <p className="win-sub">{ui.game.score(score, total, mistakes)}</p>
              <button className="btn-play" onClick={restart}>↻ {ui.game.playAgain}</button>
            </div>
          ) : (
            children({ hit, miss, streak, score, mistakes, done, finish, timeLeft, restartKey })
          )}
        </>
      )}
    </section>
  );
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
