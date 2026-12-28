"use client";
const COLORS = ["#1f5fbf", "#3b82d6", "#0fa3a3", "#f0803c", "#f5c542", "#e2557a"];
export function Confetti({ burst }: { burst: number }) {
  if (!burst) return null;
  return (
    <div className="confetti" key={burst} aria-hidden>
      {Array.from({ length: 36 }).map((_, i) => (
        <i key={i} style={{
          left: `${(i * 37) % 100}%`,
          background: COLORS[i % COLORS.length],
          animationDelay: `${(i % 9) * 0.04}s`,
          transform: `rotate(${i * 23}deg)`,
          ["--dx" as string]: `${((i * 53) % 120) - 60}px`,
        }} />
      ))}
    </div>
  );
}
