"use client";
import { levelFor, useGame } from "./game/store";
import { useEffect, useState } from "react";

export function PlayerBadge() {
  const g = useGame();
  const lv = levelFor(g.xp);
  const [pop, setPop] = useState(false);
  useEffect(() => {
    const on = () => { setPop(true); setTimeout(() => setPop(false), 600); };
    window.addEventListener("xp", on);
    return () => window.removeEventListener("xp", on);
  }, []);
  return (
    <div className={`player ${pop ? "pop" : ""}`} aria-label={`Level ${lv.index}, ${lv.name}, ${g.xp} XP`} role="status">
      <span className="lvl" aria-hidden>{lv.index}</span>
      <span className="player-text" aria-hidden>
        <b>{g.xp} XP</b>
        <small>{lv.name}</small>
        <span className="xpbar"><span style={{ width: `${lv.pct}%` }} /></span>
      </span>
    </div>
  );
}
