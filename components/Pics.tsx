import type { ReactNode } from "react";
import type { PicName } from "@/content/generated";

/** A 3D illustration from /public/pics (Microsoft Fluent Emoji, MIT license). */
export function Pic({ name, size = 72, alt = "", className = "" }: { name: PicName; size?: number; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/pics/${name}.webp`} width={size} height={size} alt={alt} aria-hidden={alt ? undefined : true} className={`pic ${className}`} loading="lazy" decoding="async" />;
}

/** Cards with a big picture on top. */
export function PicCards({ items, min = 200 }: { items: [PicName, ReactNode, ReactNode][]; min?: number }) {
  return (
    <div className="pic-cards" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))` }}>
      {items.map(([p, t, d], i) => (
        <div key={i} className="pic-card" style={{ animationDelay: `${i * 0.07}s` }}>
          <Pic name={p} size={64} />
          <h3>{t}</h3>
          <p>{d}</p>
        </div>
      ))}
    </div>
  );
}

/** A left-to-right picture flow with animated arrows: seed → plant → flower. */
export function Scene({ items, caption, rows }: { items?: [PicName, string, string?][]; rows?: [PicName, string, string?][][]; caption?: ReactNode }) {
  const all = rows ?? (items ? [items] : []);
  return (
    <figure className="scene">
      {all.map((r, ri) => (
        <div key={ri} className="scene-row">
          {r.map(([p, label, sub], i) => (
            <div key={i} className="scene-step" style={{ animationDelay: `${(ri * r.length + i) * 0.12}s` }}>
              {i > 0 && <span className="scene-arrow" aria-hidden><i /></span>}
              <div className="scene-item">
                <Pic name={p} size={60} />
                <b>{label}</b>
                {sub && <small>{sub}</small>}
              </div>
            </div>
          ))}
        </div>
      ))}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Vertical timeline with pictures. */
export function Timeline({ items }: { items: [string, PicName, string, ReactNode][] }) {
  return (
    <ol className="timeline">
      {items.map(([when, p, title, d], i) => (
        <li key={i} style={{ animationDelay: `${i * 0.08}s` }}>
          <span className="tl-when">{when}</span>
          <span className="tl-dot"><Pic name={p} size={40} /></span>
          <div className="tl-body"><b>{title}</b><p>{d}</p></div>
        </li>
      ))}
    </ol>
  );
}

/** Big illustrated callout: picture on the left, text on the right. */
export function Spotlight({ pic, title, children, tone = "coral" }: { pic: PicName; title?: ReactNode; children: ReactNode; tone?: "coral" | "teal" | "gold" | "violet" }) {
  return (
    <div className={`spotlight sp-${tone}`}>
      <Pic name={pic} size={96} />
      <div>{title && <h3>{title}</h3>}{children}</div>
    </div>
  );
}

/** Two-sided comparison with a picture heading each side. */
export function VersusCards({ left, right }: { left: { pic: PicName; title: string; sub?: string; points: ReactNode[] }; right: { pic: PicName; title: string; sub?: string; points: ReactNode[] } }) {
  return (
    <div className="versus">
      {[left, right].map((s, i) => (
        <div key={i} className={`vs-side ${i ? "r" : "l"}`}>
          <Pic name={s.pic} size={72} />
          <h3>{s.title}</h3>
          {s.sub && <small>{s.sub}</small>}
          <ul>{s.points.map((p, j) => <li key={j}>{p}</li>)}</ul>
        </div>
      ))}
      <span className="vs-badge" aria-hidden>VS</span>
    </div>
  );
}
