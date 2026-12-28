"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { course } from "@/content/course.config";
import { ui } from "@/content/ui";
import { Confetti } from "../game/Confetti";
import { addXp, finishGame, useGame, useSettings } from "../game/store";
import { createEngine, type LabLang, type LabResult, type LabRun, type LabTest } from "./engine.mjs";

export type LabProps = {
  id: string;
  title?: string;
  lang: LabLang;
  /** What to build, in one or two sentences */
  goal: ReactNode;
  /** The code the student starts with */
  starter: string;
  /** A right answer. `npm run build` runs it and stops if a test fails. */
  solution: string;
  tests: LabTest[];
  /** Data files the code can open, e.g. { "sales.csv": "day,cups\nMon,18" } (Python only) */
  files?: Record<string, string>;
  /** JavaScript the tests can use, for lang "yaml" and "text", e.g. a small firewall that follows the student's rules */
  helpers?: string;
  /** Name shown on the badge, e.g. "Firewall rules". The default is the language. */
  label?: string;
};

const NAME: Record<LabLang, string> = { java: "Java", javascript: "JavaScript", python: "Python", yaml: "YAML", text: "File" };
const isFile = (lang: LabLang) => lang === "yaml" || lang === "text";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
let engine: ReturnType<typeof createEngine> | undefined;
/** One engine for the whole visit, so Java and Python load only once. */
const getEngine = () => (engine ??= createEngine((name) => new Worker(`${base}/labs/${name}.js`, { type: name.startsWith("java-") ? "module" : "classic" })));

/** A code editor that runs the student's code against test cases, on the student's own device. */
export function LabGame({ id, title = ui.lab.title, lang, goal, starter, solution, tests, files, helpers, label }: LabProps) {
  if (!tests.length) throw new Error(`Game "${id}": a lab needs at least one test.`);
  if (isFile(lang) && tests.some((t) => !t.call || (!t.hidden && !t.name))) throw new Error(`Game "${id}": every test of a ${lang} lab needs a call and a name.`);
  const best = useGame().games[id] || 0;
  const { reduceMotion } = useSettings();
  const [code, setCode] = useState(starter);
  const [busy, setBusy] = useState("");
  const [checked, setChecked] = useState<LabRun | null>(null);
  const [ran, setRan] = useState<LabRun | null>(null);
  const [fails, setFails] = useState(0);
  const [peeked, setPeeked] = useState(false);
  const [burst, setBurst] = useState(0);
  const key = `${course.storageKey}-lab-${id}`;

  // Keep unfinished code on this device.
  useEffect(() => { try { const c = localStorage.getItem(key); if (c) setCode(c); } catch { /* storage blocked */ } }, [key]);
  useEffect(() => () => engine?.stop(), []);
  const edit = (c: string) => {
    setCode(c);
    try { if (c === starter) localStorage.removeItem(key); else localStorage.setItem(key, c); } catch { /* storage blocked */ }
  };

  const status = (s: "loading" | "compiling" | "running") => setBusy(s === "loading" ? ui.lab.loading[lang === "java" ? "java" : "python"] : ui.lab[s]);
  const start = () => { setBusy(ui.lab.running); setRan(null); setChecked(null); };
  const run = async () => {
    start();
    const r = await getEngine().run({ lang, code, files, echo: true, tests: [{ input: tests.find((t) => t.input !== undefined)?.input, expect: "" }] }, { status });
    if (r.stopped) return;
    setBusy(""); setRan(r);
  };
  const check = async () => {
    start();
    const so: LabResult[] = [];
    const r = await getEngine().run({ lang, code, files, helpers, tests }, { status, test: (_, t) => { so.push(t); setChecked({ results: [...so], stopped: false }); } });
    if (r.stopped) return;
    setBusy(""); setChecked(r);
    if (r.broken) return;
    if (r.results.length === tests.length && r.results.every((t) => t.pass)) {
      if (!best) addXp(tests.length * 10);
      finishGame(id, peeked ? 1 : 3);
      if (!reduceMotion) setBurst(Date.now());
    } else setFails((n) => n + 1);
  };
  const stop = () => { getEngine().stop(); setBusy(""); };
  const reset = () => { if (code !== starter && !confirm(ui.lab.resetConfirm)) return; stop(); edit(starter); setChecked(null); setRan(null); };

  const shown = checked ?? ran;
  const first = ran?.results[0];
  const badLine = shown?.compile?.[0]?.line ?? shown?.results.find((r) => r.line)?.line;
  const passed = checked?.results.filter((r) => r.pass).length ?? 0;
  const allPass = !busy && passed === tests.length;
  const problem = shown && (shown.broken ? ui.lab.broken : shown.noMain ? ui.lab.noMain : shown.signature ? ui.lab.signature : shown.compile ? (lang === "yaml" ? ui.lab.yaml : ui.lab.compile) : "");

  return (
    <section className={`game ${allPass ? "is-done" : ""}`} aria-label={`${ui.game.kinds.lab}: ${title}`}>
      <Confetti burst={burst} />
      <div className="game-top">
        <span className="game-kind">{ui.game.kinds.lab} · {label ?? NAME[lang]}</span>
        <h3>{title}</h3>
        <span className="game-best" role="img" aria-label={ui.game.best(best)}>{[1, 2, 3].map((i) => <b key={i} aria-hidden className={i <= best ? "on" : ""}>★</b>)}</span>
      </div>
      <div className="lab-goal"><b>{ui.game.goal}</b> {goal}</div>
      <div data-noread>
        <Editor id={id} indent={lang === "yaml" ? "  " : "    "} code={code} onChange={edit} badLine={badLine} />
        <div className="lab-row">
          <button className="primary" onClick={check} disabled={!!busy}>✓ {isFile(lang) ? ui.lab.checkFile : ui.lab.check}</button>
          {!isFile(lang) && <button className="ghost" onClick={run} disabled={!!busy}>▶ {ui.lab.run}</button>}
          {busy ? <button className="ghost" onClick={stop}>■ {ui.lab.stop}</button> : <button className="ghost" onClick={reset}>↺ {ui.lab.reset}</button>}
          <span role="status">{busy || (checked && !problem ? <b>{ui.lab.score(passed, tests.length)} {allPass && ui.lab.allPass}</b> : "")}</span>
        </div>

        {problem && (
          <div className="lab-note bad" role="alert">
            <b>{problem}</b>
            {shown?.compile && <ul>{shown.compile.slice(0, 5).map((p, i) => <li key={i}>{p.line && <b>{ui.lab.line(p.line)}: </b>}<code>{p.message}</code></li>)}</ul>}
            {shown?.broken && <p><small>{shown.broken}</small></p>}
          </div>
        )}
        {first && (
          <pre className="lab-out" aria-label={ui.lab.output} tabIndex={0}>
            {first.printed || (trouble(first) ? "" : ui.lab.nothing)}{trouble(first) && <b>{first.printed && !first.printed.endsWith("\n") ? "\n" : ""}{trouble(first)}</b>}
          </pre>
        )}

        <h4>{ui.lab.tests}</h4>
        <ol className="lab-tests">
          {tests.map((t, i) => <TestRow key={i} test={t} plain={isFile(lang)} result={checked?.results[i]} skipped={!!checked && !busy && !problem && !checked.results[i]} />)}
        </ol>
        {!allPass && checked && !busy && tests.some((t, i) => t.hidden && checked.results[i] && !checked.results[i].pass) && <p><small>{ui.lab.hiddenHelp}</small></p>}
        {fails >= 3 && !allPass && (
          <details className="lab-note" onToggle={(e) => { if (e.currentTarget.open) setPeeked(true); }}>
            <summary>{ui.lab.solution}</summary>
            <p>{ui.lab.solutionNote}</p>
            <pre className="lab-out" tabIndex={0}>{solution}</pre>
          </details>
        )}
      </div>
    </section>
  );
}

const trouble = (r: LabResult) =>
  r.timeout ? ui.lab.timeout : r.flood ? ui.lab.flood : r.error ? `${r.error}${r.line ? ` (${ui.lab.line(r.line)})` : ""}` : "";

function TestRow({ test, plain, result, skipped }: { test: LabTest; plain: boolean; result?: LabResult; skipped: boolean }) {
  const what = [test.setup, test.call].filter(Boolean).join("\n");
  const open = !test.hidden;
  const bad = result && !result.pass;
  return (
    <li className={result ? (result.pass ? "pass" : "fail") : ""}>
      <div className="lab-top">
        <b>{open ? test.name ?? ui.lab.test : ui.lab.hidden}</b>
        {result && <b className="mark">{result.pass ? `✓ ${ui.lab.pass}` : `✗ ${ui.lab.fail}`}</b>}
        {skipped && <small>{ui.lab.skipped}</small>}
      </div>
      {(open || (bad && trouble(result))) && (
        <dl>
          {open && what && !plain && <><dt>{ui.lab.test}</dt><dd>{what}</dd></>}
          {open && test.input !== undefined && <><dt>{ui.lab.input}</dt><dd>{test.input || ui.lab.nothing}</dd></>}
          {open && <><dt>{ui.lab.expected}</dt><dd>{test.expect}</dd></>}
          {bad && (trouble(result) || open) && <><dt>{ui.lab.got}</dt><dd>{trouble(result) || result.got || ui.lab.nothing}</dd></>}
          {bad && open && test.call && result.printed && <><dt>{ui.lab.printed}</dt><dd>{result.printed.trimEnd().slice(0, 500)}</dd></>}
        </dl>
      )}
    </li>
  );
}

/** Plain text box with line numbers. Works with phones, screen readers and every keyboard. */
function Editor({ id, indent, code, onChange, badLine }: { id: string; indent: string; code: string; onChange: (c: string) => void; badLine?: number }) {
  const nums = useRef<HTMLPreElement>(null);
  const leave = useRef(false);
  const lines = code.split("\n").length;
  const insert = (el: HTMLTextAreaElement, text: string) => {
    // The browser's own insert keeps Undo working.
    if (document.execCommand("insertText", false, text)) return;
    el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
    onChange(el.value);
  };
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if (e.key === "Escape") { leave.current = true; return; }
    if (e.key === "Tab" && !e.shiftKey && !leave.current) { e.preventDefault(); insert(el, indent); }
    else if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      const before = code.slice(0, el.selectionStart), line = before.slice(before.lastIndexOf("\n") + 1);
      e.preventDefault();
      insert(el, "\n" + /^\s*/.exec(line)![0] + (/[{:]\s*$/.test(line) ? indent : ""));
    }
    if (e.key !== "Shift") leave.current = false;
  };
  return (
    <>
      <div className="lab-edit" dir="ltr">
        <pre ref={nums} aria-hidden>{Array.from({ length: lines }, (_, i) => <span key={i}>{i + 1 === badLine ? <b>{i + 1}</b> : i + 1}{"\n"}</span>)}</pre>
        <textarea value={code} onChange={(e) => onChange(e.target.value)} onKeyDown={keys} onScroll={(e) => { if (nums.current) nums.current.scrollTop = e.currentTarget.scrollTop; }}
          rows={Math.min(22, Math.max(6, lines + 1))} aria-label={ui.lab.editor} aria-describedby={`${id}-help`} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" />
      </div>
      <span className="sr-only" id={`${id}-help`}>{ui.lab.editorHelp}</span>
    </>
  );
}
