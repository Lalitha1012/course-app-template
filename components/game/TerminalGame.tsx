"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ui } from "@/content/ui";
import { GameShell, type Scorer } from "./GameShell";

export type TerminalTask = {
  /** What to find out or do, in plain words. Don't give the command away. */
  goal: ReactNode;
  /** Every correct way to type it. The first one is shown as the answer. */
  accept: string[];
  /** What the computer prints */
  output: string;
  hint?: ReactNode;
  /** One line about what the output means */
  why?: ReactNode;
};

/** Spaces and quote style don't matter. Capital letters do, as in a real terminal. */
const tidy = (s: string) => s.trim().replace(/\s+/g, " ").replace(/'/g, '"');

/**
 * A practice terminal. It is a simulation: it knows only the commands written here.
 * Good for kubectl, docker, git, Linux and network tools.
 */
export function TerminalGame({ id, title = ui.game.terminalTitle, prompt = "$", intro, tasks, extras = {} }: {
  id: string; title?: string; /** text before the cursor */ prompt?: string; intro?: ReactNode; tasks: TerminalTask[];
  /** Other commands students may try, with their output. They cost nothing. */
  extras?: Record<string, string>;
}) {
  for (const t of tasks) if (!t.accept.length || t.accept.some((a) => !a.trim())) throw new Error(`Game "${id}": each task needs at least one accepted command.`);
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.terminal} total={tasks.length} instructions={<>{intro} {ui.game.terminalHelp(tasks.length)}</>}>
      {(c) => <TerminalInner key={c.restartKey} c={c} prompt={prompt} tasks={tasks} extras={extras} />}
    </GameShell>
  );
}

function TerminalInner({ c, prompt, tasks, extras }: { c: Scorer & { finish: () => void }; prompt: string; tasks: TerminalTask[]; extras: Record<string, string> }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [log, setLog] = useState<{ cmd: string; out: string; bad?: boolean }[]>([]);
  const [tries, setTries] = useState(0);
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(false);
  const [back, setBack] = useState(0); // how far up the history the student is
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (screen.current) screen.current.scrollTop = screen.current.scrollHeight; }, [log, done]);
  const t = tasks[i];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (done) return next();
    const cmd = tidy(text);
    if (!cmd) return;
    setText(""); setBack(0);
    if (cmd === "clear") return setLog([]);
    if (t.accept.some((a) => tidy(a) === cmd)) {
      setLog((l) => [...l, { cmd, out: t.output }]);
      if (!shown) c.hit(); // looking at the answer already counted as a mistake
      setDone(true);
      return;
    }
    const extra = Object.entries(extras).find(([k]) => tidy(k) === cmd);
    if (extra) return setLog((l) => [...l, { cmd, out: extra[1] }]);
    setLog((l) => [...l, { cmd, out: ui.game.terminalWrong, bad: true }]);
    setTries((n) => n + 1);
    c.miss();
  };
  const next = () => {
    if (i + 1 >= tasks.length) return c.finish();
    setI(i + 1); setDone(false); setTries(0); setShown(false);
    input.current?.focus();
  };
  const reveal = () => { setShown(true); c.miss(); input.current?.focus(); };
  const recall = (n: number) => { const k = Math.max(0, Math.min(log.length, back + n)); setBack(k); setText(k ? log[log.length - k].cmd : ""); };

  return (
    <form className="term" onSubmit={submit}>
      <p className="qq">{t.goal} <small>({i + 1}/{tasks.length})</small></p>
      <div className="term-box" dir="ltr">
        <div className="term-screen" ref={screen} role="log" tabIndex={0} aria-label={ui.game.terminalScreen}>
          {log.map((l, k) => <div key={k}><b>{prompt} {l.cmd}</b><pre className={l.bad ? "bad" : ""}>{l.out}</pre></div>)}
        </div>
        <label className="term-line"><span aria-hidden>{prompt}</span>
          <input ref={input} value={text} onChange={(e) => setText(e.target.value)} aria-label={ui.game.terminalInput} readOnly={done}
            onKeyDown={(e) => { if (e.key === "ArrowUp") { e.preventDefault(); recall(1); } if (e.key === "ArrowDown") { e.preventDefault(); recall(-1); } }}
            autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} /></label>
      </div>
      {done ? (
        <div className="feedback good" role="status">
          <span><b>{ui.game.correct}</b> {t.why}</span>
          <button className="primary" type="submit">{i + 1 >= tasks.length ? ui.game.finish : ui.game.next}</button>
        </div>
      ) : (
        <div className="lab-row">
          <button className="primary" type="submit" disabled={!text.trim()}>{ui.game.terminalEnter}</button>
          {tries >= 2 && !shown && <button className="ghost" type="button" onClick={reveal}>{ui.game.terminalReveal}</button>}
          <span role="status">{shown ? <>{ui.game.answerIs} <code>{t.accept[0]}</code></> : tries > 0 && t.hint}</span>
        </div>
      )}
    </form>
  );
}
