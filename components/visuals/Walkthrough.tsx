"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { course } from "@/content/course.config";
import { ui } from "@/content/ui";

export type Cell = string | number | null;
/** pick = chosen by the query, fade = ignored, new = just inserted, del = being deleted, chg = just changed, err = rejected */
export type Mark = "pick" | "fade" | "new" | "del" | "chg" | "err" | undefined;
export type WTable = { id: string; name: string; tone?: number; cols: string[]; rows: Cell[][]; marks?: Mark[]; badge?: string; hotCol?: string };
export type WResult = { cols: string[]; rows: Cell[][]; marks?: Mark[]; tone?: number[] } | null;
export type WCard = { title: string; sub?: string; right?: string; mark?: Mark; icon?: string };
export type WApp = { url: string; title: string; sub?: string; cards?: WCard[]; loading?: boolean; empty?: string; alert?: string; chips?: string[] };
export type WStep = {
  title: string;
  /** short label in the corner of the step panel, e.g. "CONCEPT", "CODE", "OUTPUT", "TRY IT" */
  tag: string;
  tagTone?: "blue" | "teal" | "violet" | "gold" | "red" | "green";
  body: ReactNode;
  /** code or example shown in the step panel */
  code?: string;
  codeLabel?: string;
  /** a program on the canvas; hot = line numbers (first line is 1) being run now */
  program?: { name: string; lines: string[]; hot?: number[]; badge?: string };
  /** any other picture: <DataShape/>, <MiniChart/>, <Scene/>, your own SVG ... */
  stage?: ReactNode;
  tables?: WTable[];
  result?: WResult;
  resultName?: string;
  app?: WApp;
  /** arrows: [fromTable, fromRow, toTable, toRow]; use "result" for result rows and "program" for code lines (line numbers start at 0 here) */
  links?: [string, number, string, number][];
  chip?: string;
  /** fly every link (not only links into the result), e.g. rows moving into new tables */
  flyAll?: boolean;
};

/** Names of the boxes on the canvas. Any you leave out come from content/ui.ts. */
export type WLabels = { tables?: string; program?: string; result?: string; app?: string; stage?: string; picked?: string };

const TONES = ["var(--brand)", "#d9a43a", "#3f8f87", "#6b5bd6", "#3b7dd8", "#c2507a"];
const fmt = (v: Cell) => (v === null ? ui.walk.nullText : String(v));

function offsetIn(el: HTMLElement, root: HTMLElement) {
  let x = 0, y = 0, n: HTMLElement | null = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function MiniTable({ t, kind }: { t: WTable; kind: "db" | "result" }) {
  const tone = TONES[(t.tone ?? 0) % TONES.length];
  return (
    <div className={`wt ${kind}`} style={{ ["--tone" as string]: tone }}>
      <div className="wt-head">
        <span className="wt-ico" aria-hidden>{kind === "db" ? "▦" : "▤"}</span>
        <b>{t.name}</b>
        {t.badge !== "" && <span className="wt-badge">{t.badge ?? ui.walk.rows(t.rows.length)}</span>}
      </div>
      {t.rows.length === 0 ? <div className="wt-empty">{kind === "result" ? ui.walk.emptyResult : ui.walk.emptyTable}</div> : (
        <table>
          <thead><tr>{t.cols.map((c, j) => <th key={c} className={t.hotCol === c ? "hot" : ""} style={{ ["--c" as string]: j }}>{c}</th>)}</tr></thead>
          <tbody>
            {t.rows.map((r, i) => (
              <tr key={i} data-k={`${t.id}:${i}`} className={`m-${t.marks?.[i] ?? "none"}`} style={{ animationDelay: `${i * 0.06}s` }}>
                {r.map((v, j) => <td key={j} className={`${v === null ? "null" : ""} ${t.hotCol === t.cols[j] ? "hot" : ""}`} style={{ ["--c" as string]: j, ["--r" as string]: i }}>{fmt(v)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/** A program with the running lines lit up. */
function ProgramBox({ p }: { p: NonNullable<WStep["program"]> }) {
  return (
    <div className="wprog">
      <div className="wt-head"><span className="wt-ico" aria-hidden>{"</>"}</span><b>{p.name}</b>{p.badge && <span className="wt-badge">{p.badge}</span>}</div>
      <ol>{p.lines.map((l, k) => <li key={k} data-k={`program:${k}`} className={p.hot?.includes(k + 1) ? "hot" : ""}><code>{l || " "}</code></li>)}</ol>
    </div>
  );
}

function AppFrame({ app }: { app: WApp }) {
  return (
    <div className="wapp">
      <div className="wapp-bar"><i /><i /><i /><span>🔒 {app.url}</span></div>
      <div className="wapp-body">
        <b className="wapp-title">{app.title}</b>
        {app.sub && <small className="wapp-sub">{app.sub}</small>}
        {app.chips && <div className="wapp-chips">{app.chips.map((c, i) => <span key={c} className={i === 0 ? "on" : ""}>{c}</span>)}</div>}
        {app.alert && <div className="wapp-alert">{app.alert}</div>}
        {app.loading ? (
          <div className="wapp-cards">{[0, 1, 2, 3].map((i) => <div key={i} className="wcard skel"><span /><i /><i /></div>)}<small className="wapp-wait">◌ {ui.walk.waiting}</small></div>
        ) : app.cards?.length ? (
          <div className="wapp-cards">
            {app.cards.map((c, i) => (
              <div key={`${c.title}${i}`} className={`wcard m-${c.mark ?? "none"}`} style={{ animationDelay: `${i * 0.07}s` }}>
                <span className="wcard-ico">{c.icon ?? c.title.slice(0, 1)}</span>
                <span className="wcard-txt"><b>{c.title}</b>{c.sub && <small>{c.sub}</small>}</span>
                {c.right && <span className="wcard-right">{c.right}</span>}
              </div>
            ))}
          </div>
        ) : <p className="wapp-empty">{app.empty ?? ui.walk.emptyResult}</p>}
      </div>
    </div>
  );
}

function noMotion() {
  if (typeof window === "undefined") return true;
  return document.documentElement.classList.contains("reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Fly copies of the source rows into their target rows (result rows, or rows of another table). */
function flyRows(root: HTMLElement, pairs: [string, number, string, number][]) {
  const anims: Animation[] = [];
  const hidden: HTMLElement[] = [];
  pairs.forEach(([ft, fr, tt, tr], k) => {
    const a = root.querySelector<HTMLElement>(`[data-k="${ft}:${fr}"]`);
    const b = root.querySelector<HTMLElement>(`[data-k="${tt}:${tr}"]`);
    if (!a || !b) return;
    const A = offsetIn(a, root), B = offsetIn(b, root);
    const g = document.createElement("div");
    g.className = "wt-ghost";
    g.setAttribute("aria-hidden", "true");
    Object.assign(g.style, { left: `${A.x}px`, top: `${A.y}px`, width: `${A.w}px`, height: `${A.h}px` });
    if (!a.querySelector("td")) g.textContent = a.textContent?.trim() ?? "";
    a.querySelectorAll("td").forEach((td) => {
      const s = document.createElement("span");
      s.textContent = td.textContent;
      s.style.width = `${td.offsetWidth}px`;
      g.appendChild(s);
    });
    root.appendChild(g);
    if (!hidden.includes(b)) { b.style.opacity = "0"; hidden.push(b); }
    const delay = 450 + k * 160;
    const dx = B.x - A.x, dy = B.y - A.y;
    const lift = -Math.min(60, 20 + Math.abs(dy) * 0.2);
    const an = g.animate([
      { transform: "translate(0,0) scale(1)", opacity: 0, offset: 0 },
      { transform: "translate(0,-4px) scale(1.04)", opacity: 1, offset: 0.12 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 + lift}px) scale(1.06)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${B.w / A.w}, ${B.h / A.h})`, opacity: 1, offset: 1 },
    ], { duration: 900, delay, easing: "cubic-bezier(.45,.05,.3,1)", fill: "backwards" });
    an.onfinish = () => {
      g.remove();
      b.style.opacity = "";
      b.animate([{ transform: "scale(1.06)", filter: "brightness(1.08)" }, { transform: "scale(1)", filter: "none" }], { duration: 350, easing: "ease-out" });
    };
    anims.push(an);
  });
  return () => { anims.forEach((x) => x.cancel()); root.querySelectorAll(".wt-ghost").forEach((g) => g.remove()); hidden.forEach((h) => (h.style.opacity = "")); };
}

/** Step-by-step animated walkthrough: code, data, any picture, a result and an app screen, with a step panel. */
export function Walkthrough({ title, steps, labels }: { title: string; steps: WStep[]; labels?: WLabels }) {
  const L = { ...ui.walk, ...labels };
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [paths, setPaths] = useState<string[]>([]);
  const vp = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const s = steps[i];

  const legend: { name: string; tone: number }[] = [];
  steps.forEach((st) => st.tables?.forEach((t) => { if (!legend.some((l) => l.name === t.name)) legend.push({ name: t.name, tone: t.tone ?? 0 }); }));

  const measure = useCallback(() => {
    const root = inner.current;
    if (!root || !s.links?.length) { setPaths([]); return; }
    const out: string[] = [];
    for (const [ft, fr, tt, tr] of s.links) {
      const a = root.querySelector<HTMLElement>(`[data-k="${ft}:${fr}"]`);
      const b = root.querySelector<HTMLElement>(`[data-k="${tt}:${tr}"]`);
      if (!a || !b) continue;
      const A = offsetIn(a, root), B = offsetIn(b, root);
      let x1, x2;
      if (B.x > A.x + A.w - 4) { x1 = A.x + A.w; x2 = B.x; }
      else if (A.x > B.x + B.w - 4) { x1 = A.x; x2 = B.x + B.w; }
      else { x1 = A.x + A.w; x2 = B.x + B.w; }
      const y1 = A.y + A.h / 2, y2 = B.y + B.h / 2;
      const same = x1 === A.x + A.w && x2 === B.x + B.w;
      const c = same ? 40 : Math.max(24, Math.abs(x2 - x1) / 2);
      out.push(same ? `M${x1} ${y1} C${x1 + c} ${y1} ${x2 + c} ${y2} ${x2} ${y2}` : `M${x1} ${y1} C${x1 + (x2 > x1 ? c : -c)} ${y1} ${x2 - (x2 > x1 ? c : -c)} ${y2} ${x2} ${y2}`);
    }
    setPaths(out);
  }, [s]);

  const fit = useCallback(() => {
    const v = vp.current, n = inner.current;
    if (!v || !n) return;
    const z = Math.min(1, (v.clientWidth - 44) / n.offsetWidth);
    setZoom(Math.max(0.6, Math.round(z * 100) / 100));
    v.scrollTo({ left: 0, top: 0 });
  }, []);

  useLayoutEffect(() => { fit(); measure(); }, [measure, fit, i]);
  useLayoutEffect(() => {
    const root = inner.current;
    if (!root || noMotion()) return;
    // explicit links that end in the result, or else the k-th picked row -> k-th result row
    let pairs = (s.links ?? []).filter(([, , tt]) => s.flyAll || tt === "result");
    if (!pairs.length && s.result?.rows.length && s.tables?.length) {
      const picked: [string, number][] = [];
      s.tables.forEach((t) => t.marks?.forEach((m, r) => { if (m === "pick" || m === "new" || m === "chg") picked.push([t.id, r]); }));
      pairs = s.result.rows.map((_, k) => picked[k]).filter(Boolean).map(([id, r], k) => [id, r, "result", k] as [string, number, string, number]);
    }
    if (!pairs.length) return;
    return flyRows(root, pairs);
  }, [i, s]);
  useEffect(() => {
    const n = inner.current;
    if (!n || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(n);
    return () => ro.disconnect();
  }, [measure]);
  useEffect(() => { fit(); const on = () => fit(); window.addEventListener("resize", on); return () => window.removeEventListener("resize", on); }, [fit]);
  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setI((x) => x + 1), 6500);
    return () => clearTimeout(t);
  }, [playing, i, steps.length]);
  useEffect(() => {
    railRef.current?.querySelector<HTMLElement>(".on")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [i]);

  // drag to pan (mouse only, so touch keeps native scrolling)
  const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !vp.current) return;
    drag.current = { x: e.clientX, y: e.clientY, l: vp.current.scrollLeft, t: vp.current.scrollTop };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !vp.current) return;
    vp.current.scrollLeft = drag.current.l - (e.clientX - drag.current.x);
    vp.current.scrollTop = drag.current.t - (e.clientY - drag.current.y);
  };
  const go = (n: number) => { setPlaying(false); setI(Math.max(0, Math.min(steps.length - 1, n))); };
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "INPUT") return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
  };

  const result = s.result;
  return (
    <section className="walk" aria-label={title} onKeyDown={onKey}>
      <div className="walk-stage">
        <div className="walk-top">
        <div className="walk-crumb"><span aria-hidden>▶</span> {title}</div>
        <div className="walk-legend" aria-hidden>
          {legend.map((l) => <span key={l.name}><i style={{ background: TONES[l.tone % TONES.length] }} />{l.name}</span>)}
          <span><i className="picked" />{L.picked}</span>
        </div>
        </div>
        <div className="walk-vp" ref={vp} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}
          onDoubleClick={fit} onWheel={(e) => { if (e.ctrlKey) { e.preventDefault(); setZoom((z) => Math.min(1.6, Math.max(0.5, z - e.deltaY * 0.002))); } }}>
          <div className="walk-inner" ref={inner} style={{ zoom }} key={i}>
            {s.program && (
              <div className="walk-group">
                <span className="walk-glabel">{L.program}</span>
                <ProgramBox p={s.program} />
              </div>
            )}
            {s.tables?.length ? (
              <div className="walk-group">
                <span className="walk-glabel">{L.tables}</span>
                <div className="walk-tables">{s.tables.map((t) => <MiniTable key={t.id} t={t} kind="db" />)}</div>
              </div>
            ) : null}
            {s.stage && (
              <div className="walk-group">
                <span className="walk-glabel">{L.stage}</span>
                <div className="walk-pic">{s.stage}</div>
              </div>
            )}
            {result !== undefined && (
              <div className="walk-group">
                <span className="walk-glabel">{L.result}</span>
                <MiniTable kind="result" t={{ id: "result", name: s.resultName ?? L.result.toLowerCase(), tone: 5, cols: result?.cols ?? [], rows: result?.rows ?? [], marks: result?.marks, badge: result ? ui.walk.rows(result.rows.length) : ui.walk.nothingYet }} />
              </div>
            )}
            {s.app && (
              <div className="walk-group">
                <span className="walk-glabel">{L.app}</span>
                {s.chip && <span className="walk-chip">{s.chip}</span>}
                <AppFrame app={s.app} />
              </div>
            )}
            {!s.app && s.chip && <span className="walk-chip floating">{s.chip}</span>}
            <svg className="walk-links" aria-hidden width="100%" height="100%">
              {paths.map((d, k) => <path key={k} d={d} />)}
            </svg>
          </div>
        </div>
        <p className="walk-help" aria-hidden>{ui.walk.help}</p>
        <div className="walk-ctl" data-noread>
          <button onClick={() => { if (i >= steps.length - 1) setI(0); setPlaying(!playing); }} aria-label={playing ? ui.walk.pause : ui.walk.play}>{playing ? "❚❚" : "▶"}</button>
          <button onClick={() => go(0)} aria-label={ui.walk.restart}>↺</button>
          <button className="step-btn" onClick={() => go(i - 1)} disabled={i === 0} aria-label={ui.walk.prev}>‹</button>
          <button className="step-btn" onClick={() => go(i + 1)} disabled={i === steps.length - 1} aria-label={ui.walk.nextStep}>›</button>
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))} aria-label={ui.walk.zoomOut}>−</button>
          <button onClick={fit} aria-label={ui.walk.fit}>⛶</button>
          <button onClick={() => setZoom((z) => Math.min(1.6, z + 0.1))} aria-label={ui.walk.zoomIn}>+</button>
        </div>
      </div>

      <aside className="walk-panel">
        <div className="walk-card">
          <div className="walk-meta"><span>{ui.walk.step} {i + 1} / {steps.length}</span><span className={`walk-tag t-${s.tagTone ?? "blue"}`}>{s.tag}</span></div>
          <h3 aria-live="polite">{s.title}</h3>
          <div className="walk-body">{s.body}</div>
          {s.code && <pre className="code walk-code" data-label={s.codeLabel ?? course.codeLabel}><code>{s.code}</code></pre>}
          <div className="walk-nav" data-noread>
            <button className="walk-back" onClick={() => go(i - 1)} disabled={i === 0}>← {ui.walk.back}</button>
            {i < steps.length - 1
              ? <button className="walk-next" onClick={() => go(i + 1)}>{ui.walk.next}: {steps[i + 1].title} →</button>
              : <button className="walk-next" onClick={() => go(0)}>↺ {ui.walk.again}</button>}
          </div>
        </div>
        {result !== undefined && (
          <div className="walk-card walk-rs">
            <div className="walk-rs-head"><b>▤ {L.result}</b><span>{result ? ui.walk.rows(result.rows.length) : ui.walk.nothingYet}</span></div>
            {result ? (
              <div className="walk-rs-scroll"><table>
                <thead><tr>{result.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>{result.rows.map((r, k) => <tr key={k} className={`m-${result.marks?.[k] ?? "none"}`}>{r.map((v, j) => <td key={j} className={v === null ? "null" : ""}>{fmt(v)}</td>)}</tr>)}</tbody>
              </table></div>
            ) : <p className="walk-rs-empty">◌ {ui.walk.emptyResult}</p>}
          </div>
        )}
      </aside>

      <ol className="walk-rail" ref={railRef} data-noread>
        {steps.map((st, k) => (
          <li key={k}><button className={k === i ? "on" : k < i ? "done" : ""} onClick={() => go(k)} aria-current={k === i ? "step" : undefined}>
            <span>{k + 1}</span>{st.title}
          </button></li>
        ))}
      </ol>
    </section>
  );
}
