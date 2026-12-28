import type { ReactNode } from "react";
import { course } from "@/content/course.config";
import { ui } from "@/content/ui";

export function DataTable({
  caption,
  columns,
  rows,
  rowClass,
}: {
  caption?: ReactNode;
  columns: string[];
  rows: ReactNode[][];
  rowClass?: (i: number) => string | undefined;
}) {
  return (
    <div className="table-wrap">
      <table className="data">
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="empty">{ui.walk.emptyTable}</td></tr>
          )}
          {rows.map((r, i) => (
            <tr key={i} className={rowClass?.(i)}>
              {r.map((cell, j) => <td key={j}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A code box. Also handy for formulas and example sentences: pass a different label. */
export function Code({ children, label = course.codeLabel }: { children: ReactNode; label?: string }) {
  return <pre className="code" data-label={label}><code>{children}</code></pre>;
}
