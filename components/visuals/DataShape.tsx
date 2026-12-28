export type ShapeMark = "hot" | "new" | "out" | "fade" | undefined;
type Val = string | number;

/**
 * Pictures of data structures. Works inside a lesson or as the `stage` of a walkthrough step.
 *   array: boxes with index numbers      stack: last item is the top
 *   queue: first item is the front       list:  linked list with arrows
 *   tree:  binary tree in level order, null = no node, e.g. [50, 30, 70, 20, null, 60, 90]
 * marks lines up with items: "hot" = looking at it, "new" = just added, "out" = being removed, "fade" = ignored.
 */
export function DataShape({ kind, items, marks = [], pointers = {}, caption }: {
  kind: "array" | "stack" | "queue" | "list" | "tree";
  items: (Val | null)[];
  marks?: ShapeMark[];
  /** names under an item: { 0: "low", 6: "high" } */
  pointers?: Record<number, string>;
  caption?: string;
}) {
  const alt = `${kind}: ${items.map((x) => x ?? "empty").join(", ") || "empty"}`;
  return (
    <figure className="ds" role="group" aria-label={alt}>
      {kind === "tree" ? <Tree items={items} marks={marks} /> : (
        <div className={kind === "stack" ? "ds-stack" : `ds-row ds-${kind}`}>
          {(kind === "stack" ? items.map((v, i) => [v, i] as const).reverse() : items.map((v, i) => [v, i] as const)).map(([v, i]) => (
            <div key={i} style={{ display: "contents" }}>
              <div className="ds-slot">
                {kind === "array" && <small>{i}</small>}
                {kind === "queue" && <small>{i === 0 ? "front" : i === items.length - 1 ? "back" : " "}</small>}
                {kind === "list" && <small>{i === 0 ? "head" : " "}</small>}
                <div className={`ds-cell ${marks[i] ?? ""}`} style={kind === "stack" ? { width: "100%" } : undefined}>{v ?? " "}</div>
                {(kind === "array" || pointers[i]) && <span className="ds-tag">{pointers[i] ? `↑ ${pointers[i]}` : " "}</span>}
              </div>
              {kind === "list" && <span className="ds-link" aria-hidden>→{i === items.length - 1 ? " null" : ""}</span>}
            </div>
          ))}
        </div>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Tree({ items, marks }: { items: (Val | null)[]; marks: ShapeMark[] }) {
  const depth = Math.max(1, Math.floor(Math.log2(Math.max(1, items.length))) + 1);
  const W = Math.max(220, 2 ** (depth - 1) * 62), H = depth * 68;
  const pos = (i: number) => {
    const level = Math.floor(Math.log2(i + 1));
    const k = i + 1 - 2 ** level;
    return { x: ((k + 0.5) * W) / 2 ** level, y: level * 68 + 30 };
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden>
      {items.map((v, i) => {
        const p = Math.floor((i - 1) / 2);
        if (v === null || i === 0 || items[p] === null) return null;
        const a = pos(p), b = pos(i);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      })}
      {items.map((v, i) => {
        if (v === null) return null;
        const { x, y } = pos(i);
        return <g key={i} className={marks[i] ?? ""}><circle cx={x} cy={y} r="22" /><text x={x} y={y}>{v}</text></g>;
      })}
    </svg>
  );
}
