import type { ReactNode } from "react";
import { ui } from "@/content/ui";

export function Cards({ items, cols }: { items: [ReactNode, ReactNode][]; cols?: number }) {
  return (
    <div className="cards" style={cols ? { gridTemplateColumns: `repeat(auto-fit, minmax(${cols}px, 1fr))` } : undefined}>
      {items.map(([t, d], i) => <div key={i} className="card"><h3>{t}</h3><p>{d}</p></div>)}
    </div>
  );
}
export function Callout({ children, icon = "?" }: { children: ReactNode; icon?: string }) {
  return <div className="callout" data-icon={icon}>{children}</div>;
}
export function Def({ term, children }: { term: string; children: ReactNode }) {
  return <div className="def"><span className="def-tag">{ui.definition}</span><b>{term}</b> {children}</div>;
}
export function Steps({ items }: { items: [ReactNode, ReactNode][] }) {
  return (
    <ol className="flow">
      {items.map(([t, d], i) => <li key={i}><span className="flow-n">{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}
    </ol>
  );
}
export function Acronym({ letters }: { letters: [string, string, string][] }) {
  return (
    <div className="acronym">
      {letters.map(([l, w, d], i) => <div key={i}><span className="big">{l}</span><b>{w}</b><p>{d}</p></div>)}
    </div>
  );
}
export function Compare({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table-wrap">
      <table className="data compare">
        <thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
