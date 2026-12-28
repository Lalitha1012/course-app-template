"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ui } from "@/content/ui";

/** Hand-drawn device illustrations (SVG), so architecture pictures look like real hardware. */
export type DeviceKind = "browser" | "phone" | "laptop" | "server" | "rack" | "disk" | "ram" | "log" | "gear" | "parser" | "plan" | "lock" | "cloud" | "network" | "chart" | "user" | "dba" | "cache" | "backup" | "app";

export function Device({ kind, size = 56 }: { kind: DeviceKind; size?: number }) {
  const s = { width: size, height: size };
  const ink = "#0b1f3a", blue = "#1f5fbf", sky = "#dbe8f8", mid = "#8fb4e6", gold = "#e7a93a", green = "#2f9a5c", red = "#d1344b";
  switch (kind) {
    case "browser": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="4" y="10" width="56" height="44" rx="5" fill="#fff" stroke={ink} strokeWidth="2.5"/><path d="M4 21h56" stroke={ink} strokeWidth="2.5"/><circle cx="11" cy="15.5" r="2" fill={red}/><circle cx="17" cy="15.5" r="2" fill={gold}/><circle cx="23" cy="15.5" r="2" fill={green}/><rect x="11" y="27" width="20" height="5" rx="2" fill={blue}/><rect x="11" y="36" width="42" height="4" rx="2" fill={sky}/><rect x="11" y="44" width="30" height="4" rx="2" fill={sky}/><rect x="36" y="27" width="17" height="5" rx="2" fill={mid}/></svg>);
    case "phone": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="18" y="4" width="28" height="56" rx="6" fill={ink}/><rect x="21" y="10" width="22" height="42" rx="2" fill="#fff"/><rect x="24" y="14" width="16" height="6" rx="2" fill={blue}/><rect x="24" y="23" width="16" height="5" rx="2" fill={sky}/><rect x="24" y="31" width="16" height="5" rx="2" fill={sky}/><rect x="24" y="39" width="10" height="5" rx="2" fill={mid}/><circle cx="32" cy="56" r="1.8" fill="#fff"/></svg>);
    case "laptop": case "dba": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="10" y="12" width="44" height="30" rx="3" fill={ink}/><rect x="13" y="15" width="38" height="24" fill={kind === "dba" ? "#132a4f" : "#fff"}/>{kind === "dba" ? (<><path d="M17 21h14M17 26h22M17 31h10" stroke="#7ee0a8" strokeWidth="2.4" strokeLinecap="round"/><rect x="36" y="29" width="11" height="6" rx="1.5" fill={gold}/></>) : (<><rect x="16" y="18" width="14" height="4" rx="1.5" fill={blue}/><rect x="16" y="25" width="32" height="3" rx="1.5" fill={sky}/><rect x="16" y="31" width="24" height="3" rx="1.5" fill={sky}/></>)}<path d="M4 46h56l-4 6H8z" fill="#c4d3e6" stroke={ink} strokeWidth="2"/><rect x="27" y="46" width="10" height="2" fill={ink}/></svg>);
    case "server": return (<svg viewBox="0 0 64 64" {...s} aria-hidden>{[8, 24, 40].map((y) => (<g key={y}><rect x="10" y={y} width="44" height="14" rx="3" fill="#1d3357" stroke={ink} strokeWidth="2"/><circle cx="17" cy={y + 7} r="2" fill="#7ee0a8"/><circle cx="23" cy={y + 7} r="2" fill={gold}/><path d={`M32 ${y + 4}v6M36 ${y + 4}v6M40 ${y + 4}v6M44 ${y + 4}v6`} stroke={mid} strokeWidth="2"/></g>))}</svg>);
    case "rack": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="12" y="2" width="40" height="60" rx="3" fill={ink}/>{[6, 16, 26, 36, 46].map((y) => (<g key={y}><rect x="16" y={y} width="32" height="8" rx="1.5" fill="#26406b"/><circle cx="20" cy={y + 4} r="1.6" fill="#7ee0a8"/><path d={`M28 ${y + 2}h16M28 ${y + 6}h12`} stroke={mid} strokeWidth="1.4"/></g>))}</svg>);
    case "disk": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><path d="M10 14v36c0 5 10 9 22 9s22-4 22-9V14" fill={blue} stroke={ink} strokeWidth="2.5"/><ellipse cx="32" cy="14" rx="22" ry="9" fill={mid} stroke={ink} strokeWidth="2.5"/><path d="M10 26c0 5 10 9 22 9s22-4 22-9M10 38c0 5 10 9 22 9s22-4 22-9" fill="none" stroke={ink} strokeWidth="2" opacity=".55"/></svg>);
    case "ram": case "cache": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="4" y="18" width="56" height="24" rx="2" fill={green} stroke={ink} strokeWidth="2.5"/>{[9, 21, 33, 45].map((x) => <rect key={x} x={x} y="23" width="9" height="12" rx="1" fill={ink}/>)}<path d="M8 42v6M14 42v6M20 42v6M26 42v6M38 42v6M44 42v6M50 42v6M56 42v6" stroke={gold} strokeWidth="2.4"/>{kind === "cache" && <rect x="40" y="6" width="20" height="10" rx="3" fill={gold}/>}</svg>);
    case "log": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><path d="M14 6h28l10 10v42H14z" fill="#fff" stroke={ink} strokeWidth="2.5"/><path d="M42 6v10h10" fill={sky} stroke={ink} strokeWidth="2.5"/>{[24, 31, 38, 45].map((y, k) => <g key={y}><circle cx="21" cy={y} r="2" fill={k === 3 ? gold : green}/><path d={`M26 ${y}h${k % 2 ? 14 : 20}`} stroke={mid} strokeWidth="2.6" strokeLinecap="round"/></g>)}</svg>);
    case "gear": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><path d="M32 6l5 6 8-2 2 8 8 3-3 8 4 7-7 4v8l-8 1-4 7-7-4-7 4-4-7-8-1v-8l-7-4 4-7-3-8 8-3 2-8 8 2z" fill={mid} stroke={ink} strokeWidth="2.5" strokeLinejoin="round"/><circle cx="32" cy="33" r="9" fill="#fff" stroke={ink} strokeWidth="2.5"/></svg>);
    case "parser": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="6" y="10" width="52" height="44" rx="5" fill="#fff" stroke={ink} strokeWidth="2.5"/><text x="12" y="28" fontSize="11" fontFamily="monospace" fontWeight="700" fill={blue}>SELECT</text><text x="12" y="42" fontSize="11" fontFamily="monospace" fill={ink}>FROM ✓</text><circle cx="49" cy="44" r="7" fill={green}/><path d="M45.5 44l2.5 2.5 4.5-5" stroke="#fff" strokeWidth="2.2" fill="none"/></svg>);
    case "plan": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="24" y="6" width="16" height="12" rx="3" fill={blue}/><rect x="6" y="40" width="18" height="12" rx="3" fill={mid}/><rect x="40" y="40" width="18" height="12" rx="3" fill={mid}/><rect x="23" y="24" width="18" height="10" rx="3" fill={gold}/><path d="M32 18v6M32 34l-17 6M32 34l17 6" stroke={ink} strokeWidth="2.4"/></svg>);
    case "lock": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><path d="M20 28v-8a12 12 0 0124 0v8" fill="none" stroke={ink} strokeWidth="4"/><rect x="12" y="28" width="40" height="28" rx="5" fill={gold} stroke={ink} strokeWidth="2.5"/><circle cx="32" cy="40" r="4" fill={ink}/><path d="M32 43v6" stroke={ink} strokeWidth="3"/></svg>);
    case "cloud": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><path d="M18 48a11 11 0 01-1-22 15 15 0 0129-3 11 11 0 012 25z" fill={sky} stroke={ink} strokeWidth="2.5"/></svg>);
    case "network": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><circle cx="32" cy="32" r="24" fill={sky} stroke={ink} strokeWidth="2.5"/><path d="M8 32h48M32 8c-10 12-10 36 0 48M32 8c10 12 10 36 0 48M13 18h38M13 46h38" fill="none" stroke={blue} strokeWidth="2"/></svg>);
    case "chart": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="6" y="8" width="52" height="48" rx="5" fill="#fff" stroke={ink} strokeWidth="2.5"/><rect x="14" y="34" width="8" height="14" fill={mid}/><rect x="28" y="24" width="8" height="24" fill={blue}/><rect x="42" y="16" width="8" height="32" fill={gold}/></svg>);
    case "user": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><circle cx="32" cy="22" r="11" fill={gold} stroke={ink} strokeWidth="2.5"/><path d="M12 58c0-12 9-20 20-20s20 8 20 20z" fill={blue} stroke={ink} strokeWidth="2.5"/></svg>);
    case "backup": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="8" y="14" width="48" height="36" rx="4" fill="#26406b" stroke={ink} strokeWidth="2.5"/><circle cx="24" cy="32" r="8" fill={mid}/><circle cx="40" cy="32" r="8" fill={mid}/><circle cx="24" cy="32" r="2.5" fill={ink}/><circle cx="40" cy="32" r="2.5" fill={ink}/><path d="M24 24h16" stroke={mid} strokeWidth="2"/></svg>);
    case "app": return (<svg viewBox="0 0 64 64" {...s} aria-hidden><rect x="8" y="8" width="48" height="48" rx="10" fill={blue} stroke={ink} strokeWidth="2.5"/><path d="M22 24h20M22 32h20M22 40h12" stroke="#fff" strokeWidth="3" strokeLinecap="round"/></svg>);
  }
}

export type FlowNode = { id: string; label: string; sub?: string; kind?: DeviceKind; /** emoji, if none of the drawings fit */ icon?: string; x: number; y: number; w?: number; h?: number };
export type FlowGroup = { label: string; x: number; y: number; w: number; h: number; tone?: "navy" | "blue" | "sky" | "gold" | "green" };
export type FlowStep = { at: string; title: string; body: ReactNode; carry?: string; lit?: string[] };

/**
 * An animated map: boxes on a canvas, connected by wires. A packet travels from box to box, one step at a time.
 * Good for request/response, compilers, pipelines, life cycles. Every "at" must be the id of a node.
 */
export function FlowMap({ title, width, height, nodes, groups = [], wires, steps }: {
  title: string; width: number; height: number; nodes: FlowNode[]; groups?: FlowGroup[]; wires: [string, string, string?][]; steps: FlowStep[];
}) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [playing, setPlaying] = useState(false);
  const vp = useRef<HTMLDivElement>(null);
  const s = steps[i];
  const byId = (id: string) => nodes.find((n) => n.id === id)!;
  const center = (n: FlowNode) => ({ x: n.x + (n.w ?? 120) / 2, y: n.y + (n.h ?? 96) / 2 });
  const visited = new Set(steps.slice(0, i + 1).map((st) => st.at));

  const fit = useCallback(() => {
    const v = vp.current;
    if (!v) return;
    setZoom(Math.max(0.4, Math.min(1, Math.round(((v.clientWidth - 24) / width) * 100) / 100)));
  }, [width]);
  useLayoutEffect(() => { fit(); }, [fit]);
  useEffect(() => { const on = () => fit(); window.addEventListener("resize", on); return () => window.removeEventListener("resize", on); }, [fit]);
  useEffect(() => {
    if (!playing) return;
    if (i >= steps.length - 1) { setPlaying(false); return; }
    const t = setTimeout(() => setI((x) => x + 1), 4200);
    return () => clearTimeout(t);
  }, [playing, i, steps.length]);
  const go = (n: number) => { setPlaying(false); setI(Math.max(0, Math.min(steps.length - 1, n))); };
  const p = center(byId(s.at));
  const prev = i > 0 ? steps[i - 1].at : s.at;

  return (
    <section className="arch" aria-label={title} onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
      <div className="arch-top"><span className="walk-crumb">▶ {title}</span>
        <span className="arch-ctl" data-noread>
          <button onClick={() => { if (i >= steps.length - 1) setI(0); setPlaying(!playing); }} aria-label={playing ? ui.walk.pause : ui.walk.play}>{playing ? "❚❚" : "▶"}</button>
          <button onClick={() => go(0)} aria-label={ui.walk.restart}>↺</button>
        </span>
      </div>
      <div className="arch-vp" ref={vp}>
        <div className="arch-canvas" style={{ width, height, zoom }}>
          {groups.map((g) => (
            <div key={g.label} className={`arch-group g-${g.tone ?? "sky"}`} style={{ left: g.x, top: g.y, width: g.w, height: g.h }}><span>{g.label}</span></div>
          ))}
          <svg className="arch-wires" width={width} height={height} aria-hidden>
            {wires.map(([a, b, label], k) => {
              const A = center(byId(a)), B = center(byId(b));
              const hot = (s.at === b && prev === a) || (s.at === a && prev === b);
              return (<g key={k} className={hot ? "hot" : visited.has(a) && visited.has(b) ? "done" : ""}>
                <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} />
                {label && <text x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 - 6} textAnchor="middle">{label}</text>}
              </g>);
            })}
          </svg>
          {nodes.map((n) => (
            <div key={n.id} className={`arch-node ${s.at === n.id ? "on" : ""} ${s.lit?.includes(n.id) ? "lit" : ""} ${visited.has(n.id) ? "seen" : ""}`}
              style={{ left: n.x, top: n.y, width: n.w ?? 120, height: n.h ?? 96 }}>
              {n.icon && <span className="arch-icon" aria-hidden>{n.icon}</span>}
              {n.kind && <Device kind={n.kind} size={Math.min(48, (n.h ?? 96) - 44)} />}
              <b>{n.label}</b>
              {n.sub && <small>{n.sub}</small>}
            </div>
          ))}
          {s.carry && <div className="arch-packet" style={{ transform: `translate(${p.x}px, ${p.y - (byId(s.at).h ?? 96) / 2 - 14}px)` }} aria-hidden>
            {s.carry}
          </div>}
        </div>
      </div>
      <div className="arch-panel">
        <div className="walk-meta"><span>{ui.walk.step} {i + 1} / {steps.length}</span><span className="walk-tag t-concept">{byId(s.at).label}</span></div>
        <h3 aria-live="polite">{s.title}</h3>
        <div className="walk-body">{s.body}</div>
        <div className="walk-nav" data-noread>
          <button className="walk-back" onClick={() => go(i - 1)} disabled={i === 0}>← {ui.walk.back}</button>
          {i < steps.length - 1
            ? <button className="walk-next" onClick={() => go(i + 1)}>{ui.walk.next}: {steps[i + 1].title} →</button>
            : <button className="walk-next" onClick={() => go(0)}>↺ {ui.walk.again}</button>}
        </div>
      </div>
      <ol className="walk-rail arch-rail" data-noread>
        {steps.map((st, k) => (
          <li key={k}><button className={k === i ? "on" : k < i ? "done" : ""} onClick={() => go(k)} aria-current={k === i ? "step" : undefined}><span>{k + 1}</span>{st.title}</button></li>
        ))}
      </ol>
    </section>
  );
}
