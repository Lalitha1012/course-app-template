/**
 * A small bar or line chart. Works inside a lesson or as the `stage` of a walkthrough step.
 * hot = positions to highlight (0 = first). refLine draws a dashed line, e.g. the average.
 */
export function MiniChart({ kind = "bar", data, hot = [], refLine, unit = "", caption }: {
  kind?: "bar" | "line";
  data: [string, number][];
  hot?: number[];
  refLine?: { value: number; label: string };
  unit?: string;
  caption?: string;
}) {
  const W = 440, H = 250, L = 14, R = 14, T = 28, B = 30;
  const top = Math.max(1, ...data.map((d) => d[1]), refLine?.value ?? 0);
  const x = (i: number) => L + ((i + 0.5) * (W - L - R)) / data.length;
  const y = (v: number) => T + (1 - v / top) * (H - T - B);
  const bw = Math.min(56, ((W - L - R) / data.length) * 0.66);
  const alt = `${kind} chart. ${data.map(([k, v]) => `${k}: ${v}${unit}`).join(", ")}.${refLine ? ` ${refLine.label}: ${refLine.value}${unit}.` : ""}`;
  if (data.some((d) => d[1] < 0)) throw new Error("MiniChart only draws values of 0 or more.");
  return (
    <figure className="mchart">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={alt}>
        <line className="axis" x1={L} x2={W - R} y1={y(0)} y2={y(0)} />
        {kind === "line" && <polyline className="line" points={data.map((d, i) => `${x(i)},${y(d[1])}`).join(" ")} />}
        {data.map(([k, v], i) => (
          <g key={i}>
            {kind === "bar"
              ? <rect className={`bar ${hot.includes(i) ? "hot" : ""}`} x={x(i) - bw / 2} y={y(v)} width={bw} height={y(0) - y(v)} rx="4" />
              : <circle className={`bar ${hot.includes(i) ? "hot" : ""}`} cx={x(i)} cy={y(v)} r="6" />}
            <text x={x(i)} y={H - 10} textAnchor="middle">{k}</text>
          </g>
        ))}
        {refLine && <line className="ref" x1={L} x2={W - R} y1={y(refLine.value)} y2={y(refLine.value)} />}
        {data.map(([, v], i) => <text key={i} className="val" x={x(i)} y={y(v) - 9} textAnchor="middle">{v}{unit}</text>)}
      </svg>
      {(caption || refLine) && <figcaption>{refLine && <><b>- - - {refLine.label}: {refLine.value}{unit}</b>{caption ? ". " : ""}</>}{caption}</figcaption>}
    </figure>
  );
}
