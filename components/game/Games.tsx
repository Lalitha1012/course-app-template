"use client";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { course } from "@/content/course.config";
import { ui } from "@/content/ui";
import { GameShell, shuffle, type Scorer } from "./GameShell";

/** Content mistakes stop the build with a message that names the game. */
function check(id: string, ok: boolean, problem: string) {
  if (!ok) throw new Error(`Game "${id}": ${problem}`);
}

type Ctl = Scorer & { finish: () => void; restartKey: number; timeLeft: number | null };

/* ---------------- Quiz with lives ---------------- */
export type Q = { q: ReactNode; options: string[]; answer: number; why?: ReactNode };

export function QuizGame({ id, title = ui.game.quizTitle, questions }: { id: string; title?: string; questions: Q[] }) {
  for (const q of questions) check(id, q.options.length >= 2 && q.options.length <= 4 && !!q.options[q.answer], "each question needs 2 to 4 options, and answer must be the position of the right one (0 = first).");
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.quiz} total={questions.length}
      instructions={ui.game.quizHelp(questions.length)}>
      {(c) => <QuizInner key={c.restartKey} c={c} questions={questions} />}
    </GameShell>
  );
}
function QuizInner({ c, questions }: { c: Ctl; questions: Q[] }) {
  const order = useMemo(() => shuffle(questions), [questions]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [lives, setLives] = useState(3);
  const q = order[i];
  const choose = (j: number) => {
    if (pick !== null) return;
    setPick(j);
    if (j === q.answer) c.hit();
    else { c.miss(); setLives((l) => l - 1); }
  };
  const next = () => {
    if (lives <= 0 || i + 1 >= order.length) return c.finish();
    setI(i + 1); setPick(null);
  };
  return (
    <div className="quiz-game">
      <div className="lives">{[0, 1, 2].map((k) => <span key={k} className={k < lives ? "on" : ""}>♥</span>)}<small>{ui.game.question(i + 1, order.length)}</small></div>
      <p className="qq">{q.q}</p>
      <div className="opts">
        {q.options.map((o, j) => (
          <button key={j} className={`opt ${pick === null ? "" : j === q.answer ? "right" : pick === j ? "wrong shake" : "dim"}`} onClick={() => choose(j)}>
            <span className="opt-key">{"ABCD"[j]}</span>{o}
          </button>
        ))}
      </div>
      {pick !== null && (
        <div className={`feedback ${pick === q.answer ? "good" : "bad"}`}>
          <b>{pick === q.answer ? ui.game.correct : ui.game.notQuite}</b> {q.why}
          <button className="primary" onClick={next}>{lives <= 0 ? ui.game.seeResults : i + 1 >= order.length ? ui.game.finish : ui.game.next}</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Match pairs ---------------- */
export function MatchGame({ id, title = ui.game.matchTitle, pairs }: { id: string; title?: string; pairs: [string, string][] }) {
  check(id, new Set(pairs.map((p) => p[0])).size === pairs.length && new Set(pairs.map((p) => p[1])).size === pairs.length, "every term and every meaning must be different.");
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.match} total={pairs.length}
      instructions={ui.game.matchHelp}>
      {(c) => <MatchInner key={c.restartKey} c={c} pairs={pairs} />}
    </GameShell>
  );
}
function MatchInner({ c, pairs }: { c: Ctl; pairs: [string, string][] }) {
  const left = useMemo(() => shuffle(pairs.map((p, i) => ({ t: p[0], i }))), [pairs]);
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ t: p[1], i }))), [pairs]);
  const [sel, setSel] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [bad, setBad] = useState<number | null>(null);
  const pickRight = (i: number) => {
    if (sel === null || done.has(i)) return;
    if (sel === i) {
      const d = new Set(done); d.add(i); setDone(d); setSel(null); c.hit();
      if (d.size === pairs.length) setTimeout(c.finish, 500);
    } else { c.miss(); setBad(i); setTimeout(() => setBad(null), 450); }
  };
  return (
    <div className="match">
      <div className="match-col">
        {left.map((l) => (
          <button key={l.i} disabled={done.has(l.i)} className={`tile term ${sel === l.i ? "sel" : ""} ${done.has(l.i) ? "matched" : ""}`} onClick={() => setSel(l.i)}>{l.t}</button>
        ))}
      </div>
      <div className="match-col">
        {right.map((r) => (
          <button key={r.i} disabled={done.has(r.i)} className={`tile def ${done.has(r.i) ? "matched" : ""} ${bad === r.i ? "shake wrongflash" : ""}`} onClick={() => pickRight(r.i)}>{r.t}</button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Sort into buckets ---------------- */
export function SortGame({ id, title = ui.game.sortTitle, buckets, items, timeLimit }: {
  id: string; title?: string; buckets: string[]; items: [string, number][]; timeLimit?: number;
}) {
  check(id, items.every((x) => !!buckets[x[1]]), "each item's number must be the position of a bin (0 = first).");
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.sort} total={items.length} timeLimit={timeLimit}
      instructions={<>{ui.game.sortHelp} {buckets.map((b) => <b key={b} className="inline-bin">{b}</b>)}</>}>
      {(c) => <SortInner key={c.restartKey} c={c} buckets={buckets} items={items} />}
    </GameShell>
  );
}
function SortInner({ c, buckets, items }: { c: Ctl; buckets: string[]; items: [string, number][] }) {
  const deck = useMemo(() => shuffle(items), [items]);
  const [i, setI] = useState(0);
  const [flash, setFlash] = useState<{ b: number; ok: boolean } | null>(null);
  const [counts, setCounts] = useState<number[]>(buckets.map(() => 0));
  const card = deck[i];
  const drop = (b: number) => {
    if (!card || flash) return;
    const ok = b === card[1];
    if (ok) c.hit(); else c.miss();
    setFlash({ b: ok ? b : card[1], ok });
    if (ok) { const n = [...counts]; n[b]++; setCounts(n); }
    setTimeout(() => {
      setFlash(null);
      if (i + 1 >= deck.length) c.finish(); else setI(i + 1);
    }, ok ? 350 : 900);
  };
  return (
    <div className="sort">
      <div className="sort-card-wrap">
        {card && <div key={i} className={`sort-card ${flash ? (flash.ok ? "good" : "bad shake") : "drop-in"}`}>{card[0]}</div>}
        <small>{ui.game.cardsLeft(deck.length - i)}</small>
      </div>
      <div className="bins" style={{ gridTemplateColumns: `repeat(${Math.min(buckets.length, 4)}, 1fr)` }}>
        {buckets.map((b, j) => (
          <button key={b} className={`bin ${flash?.b === j ? (flash.ok ? "good" : "answer") : ""}`} onClick={() => drop(j)}>
            <span>{b}</span><small aria-label={ui.game.sorted(counts[j])}>{counts[j]}</small>
          </button>
        ))}
      </div>
      {flash && !flash.ok && <p className="hint center">{ui.game.goesIn} <b>{buckets[flash.b]}</b>.</p>}
    </div>
  );
}

/* ---------------- True / False blitz ---------------- */
export function BlitzGame({ id, title = ui.game.blitzTitle, statements, timeLimit = 45 }: {
  id: string; title?: string; statements: [string, boolean, string?][]; timeLimit?: number;
}) {
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.blitz} total={statements.length} timeLimit={timeLimit}
      instructions={ui.game.blitzHelp(statements.length)}>
      {(c) => <BlitzInner key={c.restartKey} c={c} statements={statements} />}
    </GameShell>
  );
}
function BlitzInner({ c, statements }: { c: Ctl; statements: [string, boolean, string?][] }) {
  const deck = useMemo(() => shuffle(statements), [statements]);
  const [i, setI] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; why?: string } | null>(null);
  const s = deck[i];
  const answer = (v: boolean) => {
    if (!s || fb) return;
    const ok = v === s[1];
    if (ok) c.hit(); else c.miss();
    setFb({ ok, why: s[2] });
    setTimeout(() => { setFb(null); if (i + 1 >= deck.length) c.finish(); else setI(i + 1); }, ok ? 400 : 1600);
  };
  return (
    <div className="blitz">
      {s && <div key={i} className={`blitz-card ${fb ? (fb.ok ? "good" : "bad shake") : "drop-in"}`}>{s[0]}</div>}
      {fb && !fb.ok && <p className="hint center">{ui.game.thatOneIs} <b>{s[1] ? ui.game.true : ui.game.false}</b>{fb.why ? `: ${fb.why}` : "."}</p>}
      <div className="tf">
        <button className="tf-btn t" onClick={() => answer(true)}>{ui.game.true}</button>
        <button className="tf-btn f" onClick={() => answer(false)}>{ui.game.false}</button>
      </div>
    </div>
  );
}

/* ---------------- Put in order ---------------- */
export function OrderGame({ id, title = ui.game.orderTitle, steps, prompt }: { id: string; title?: string; steps: string[]; prompt: string }) {
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.order} total={steps.length} instructions={prompt}>
      {(c) => <OrderInner key={c.restartKey} c={c} steps={steps} />}
    </GameShell>
  );
}
function OrderInner({ c, steps }: { c: Ctl; steps: string[] }) {
  const pool = useMemo(() => shuffle(steps.map((t, i) => ({ t, i }))), [steps]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [bad, setBad] = useState<number | null>(null);
  const take = (i: number) => {
    if (placed.includes(i)) return;
    if (steps[i] === steps[placed.length]) { // identical lines can be used in any order
      const p = [...placed, i]; setPlaced(p); c.hit();
      if (p.length === steps.length) setTimeout(c.finish, 500);
    } else { c.miss(); setBad(i); setTimeout(() => setBad(null), 450); }
  };
  return (
    <div className="order">
      <ol className="order-slots">
        {steps.map((_, k) => <li key={k} className={placed[k] !== undefined ? "filled" : ""}>{placed[k] !== undefined ? steps[placed[k]] : <span>{ui.game.slot(k + 1)}</span>}</li>)}
      </ol>
      <div className="order-pool">
        {pool.map((p) => (
          <button key={p.i} disabled={placed.includes(p.i)} className={`tile ${placed.includes(p.i) ? "matched" : ""} ${bad === p.i ? "shake wrongflash" : ""}`} onClick={() => take(p.i)}>{p.t}</button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Fill the blanks (code, sentences, formulas) ---------------- */
export type Blank = { goal: string; template: string; answers: string[]; decoys: string[] };
/** template uses ___ for blanks; answers in order; extra wrong choices in decoys. text = normal text instead of a code box. */
export function BlanksGame({ id, title = ui.game.blanksTitle, puzzles, text = false, label = course.codeLabel }: {
  id: string; title?: string; puzzles: Blank[]; text?: boolean; label?: string;
}) {
  for (const p of puzzles) check(id, p.template.split("___").length - 1 === p.answers.length, `"${p.goal}" has ${p.template.split("___").length - 1} gaps (___) but ${p.answers.length} answers.`);
  const total = puzzles.reduce((n, p) => n + p.answers.length, 0);
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.blanks} total={total} instructions={ui.game.blanksHelp}>
      {(c) => <BlanksInner key={c.restartKey} c={c} puzzles={puzzles} text={text} label={label} />}
    </GameShell>
  );
}
function BlanksInner({ c, puzzles, text, label }: { c: Ctl; puzzles: Blank[]; text: boolean; label: string }) {
  const [pi, setPi] = useState(0);
  const [filled, setFilled] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const p = puzzles[pi];
  const chips = useMemo(() => shuffle([...new Set([...p.answers, ...p.decoys])]), [p]);
  const parts = p.template.split("___");
  const pick = (w: string) => {
    if (filled.length >= p.answers.length) return;
    if (w === p.answers[filled.length]) {
      const f = [...filled, w]; setFilled(f); c.hit();
      if (f.length === p.answers.length) {
        setTimeout(() => { if (pi + 1 >= puzzles.length) c.finish(); else { setPi(pi + 1); setFilled([]); } }, 900);
      }
    } else { c.miss(); setBad(w); setTimeout(() => setBad(null), 450); }
  };
  const body = parts.map((part, k) => (
    <span key={k}>{part}{k < parts.length - 1 && <span className={`blank ${filled[k] ? "ok" : k === filled.length ? "next" : ""}`}>{filled[k] || "____"}</span>}</span>
  ));
  return (
    <div className="blanks">
      <p className="goal"><b>{ui.game.goal}</b> {p.goal} <small>({pi + 1}/{puzzles.length})</small></p>
      {text ? <p className="blank-text">{body}</p> : <pre className="code" data-label={label}><code>{body}</code></pre>}
      <div className="chips">
        {chips.map((w) => <button key={w} className={`chip-btn ${bad === w ? "shake wrongflash" : ""}`} onClick={() => pick(w)}>{w}</button>)}
      </div>
    </div>
  );
}

/* ---------------- Type the answer (translations, code output, calculations) ---------------- */
export type TypeQ = { q: ReactNode; code?: string; /** every spelling you accept; the first one is shown as the answer */ answers: string[]; why?: ReactNode };
const tidy = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
const loose = (s: string) => tidy(s).toLocaleLowerCase().replace(/^[¿¡]+|[.!?]+$/g, "").trim();
const noAccents = (s: string) => loose(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** exact = capital letters and punctuation must match (use it for code). Otherwise a missing accent is accepted and pointed out. */
export function TypeGame({ id, title = ui.game.typeTitle, questions, exact = false, label = course.codeLabel }: {
  id: string; title?: string; questions: TypeQ[]; exact?: boolean; label?: string;
}) {
  for (const q of questions) check(id, q.answers.length > 0 && q.answers.every((a) => a.trim() !== ""), "each question needs at least one accepted answer.");
  return (
    <GameShell id={id} title={title} kind={ui.game.kinds.type} total={questions.length} instructions={ui.game.typeHelp(questions.length)}>
      {(c) => <TypeInner key={c.restartKey} c={c} questions={questions} exact={exact} label={label} />}
    </GameShell>
  );
}
function TypeInner({ c, questions, exact, label }: { c: Ctl; questions: TypeQ[]; exact: boolean; label: string }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [fb, setFb] = useState<"right" | "accent" | "wrong" | null>(null);
  const q = questions[i];
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (fb) return next();
    if (!text.trim()) return;
    const same = exact ? q.answers.some((a) => tidy(a) === tidy(text)) : q.answers.some((a) => loose(a) === loose(text));
    const near = !exact && !same && q.answers.some((a) => noAccents(a) === noAccents(text));
    if (same || near) c.hit(); else c.miss();
    setFb(same ? "right" : near ? "accent" : "wrong");
  };
  const next = () => {
    if (i + 1 >= questions.length) return c.finish();
    setI(i + 1); setText(""); setFb(null);
  };
  return (
    <form className="type-game" onSubmit={submit}>
      <p className="qq">{q.q} <small>({i + 1}/{questions.length})</small></p>
      {q.code && <pre className="code" data-label={label}><code>{q.code}</code></pre>}
      <div className="type-row">
        <input key={i} className="type-input" value={text} readOnly={!!fb} onChange={(e) => setText(e.target.value)} aria-label={ui.game.yourAnswer} placeholder={ui.game.yourAnswer}
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} />
        {!fb && <button className="primary" type="submit" disabled={!text.trim()}>{ui.game.check}</button>}
      </div>
      {fb && (
        <div className={`feedback ${fb === "wrong" ? "bad" : "good"}`} role="status">
          <span><b>{fb === "right" ? ui.game.correct : fb === "accent" ? ui.game.watchAccents : ui.game.notQuite}</b>{" "}
            {fb === "wrong" && <>{ui.game.answerIs} </>}{fb !== "right" && <b className="type-answer">{q.answers[0]}</b>}{fb !== "right" && q.why ? ". " : " "}{q.why}</span>
          <button className="primary" type="submit" autoFocus>{i + 1 >= questions.length ? ui.game.finish : ui.game.next}</button>
        </div>
      )}
    </form>
  );
}
