"use client";
import Link from "next/link";
import { useEffect } from "react";
import { gameIndex } from "@/content/generated";
import { ui } from "@/content/ui";
import { LEVELS } from "@/content/course.config";
import { levelFor, markVisited, resetAll, useGame } from "./game/store";
import { MoveProgress } from "./MoveProgress";

function unitStars(games: Record<string, number>, slug: string) {
  const ids = gameIndex[slug] || [];
  const got = ids.reduce((s, id) => s + (games[id] || 0), 0);
  return { got, max: ids.length * 3, count: ids.length };
}

/** Star progress bar on a unit card. */
export function UnitProgress({ unit }: { unit: string }) {
  const g = useGame();
  const { got, max } = unitStars(g.games, unit);
  if (!max) return null;
  const pct = Math.round((got / max) * 100);
  return (
    <span className="unit-progress-row">
      <span className="unit-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={ui.starsOf(got, max)}>
        <span style={{ width: `${pct}%` }} />
      </span>
      <small className="unit-stars">★ {got}/{max}</small>
    </span>
  );
}

export function MarkVisited({ unit, step }: { unit: string; step: number }) {
  useEffect(() => { markVisited(unit, step); }, [unit, step]);
  return null;
}

export function VisitedDot({ unit, step }: { unit: string; step: number }) {
  const g = useGame();
  const seen = (g.visited[unit] || []).includes(step);
  return <span className={`dot ${seen ? "seen" : ""}`} aria-label={seen ? ui.visited : undefined}>{seen ? "✓" : step}</span>;
}

/** Player card on the home page. */
export function PlayerStats({ units }: { units: { slug: string; letter: string; title: string; icon: string }[] }) {
  const g = useGame();
  const lv = levelFor(g.xp);
  const totalStars = Object.values(g.games).reduce((a, b) => a + b, 0);
  const badges = units.filter((u) => {
    const s = unitStars(g.games, u.slug);
    return s.count > 0 && Object.keys(g.games).filter((id) => (gameIndex[u.slug] || []).includes(id)).length === s.count;
  });
  return (
    <section className="stats" aria-label={ui.yourProgress}>
      <div className="stat-main">
        <span className="lvl big" aria-hidden>{lv.index}</span>
        <div>
          <p className="eyebrow">{ui.level(lv.index, LEVELS.length)}</p>
          <h2>{lv.name}</h2>
          <span className="xpbar wide"><span style={{ width: `${lv.pct}%` }} /></span>
          <small>{g.xp} XP{lv.next ? ` · ${ui.xpTo(lv.next.xp - g.xp, lv.next.name)}` : ` · ${ui.maxLevel}`}</small>
        </div>
      </div>
      <div className="stat-grid">
        <div><b>{g.xp}</b><small>XP</small></div>
        <div><b>★ {totalStars}</b><small>{ui.stars}</small></div>
        <div><b>🔥 {g.bestStreak}</b><small>{ui.bestStreak}</small></div>
        <div><b>🏅 {badges.length}</b><small>{ui.unitsCleared}</small></div>
      </div>
      {badges.length > 0 && (
        <div className="badges" aria-label={ui.badges}>
          {badges.map((u) => <Link key={u.slug} href={`/${u.slug}/1`} className="badge-chip" title={u.title}>{u.icon} {u.letter}</Link>)}
        </div>
      )}
      <div className="stat-actions">
        <MoveProgress />
        {g.xp > 0 && <button className="ghost small" onClick={() => { if (confirm(ui.resetConfirm)) resetAll(); }}>{ui.reset}</button>}
      </div>
    </section>
  );
}
