import Link from "next/link";
import { Pic } from "@/components/Pics";
import { course, units, PHASES, publishedUnits } from "@/content/course";
import { ui, unitLabel } from "@/content/ui";
import { PlayerStats, UnitProgress } from "@/components/Progress";
import { gameIndex } from "@/content/generated";

export default function Home() {
  const first = publishedUnits[0];
  const totalGames = Object.values(gameIndex).reduce((a, b) => a + b.length, 0);
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero">
        <div className="hero-inner">
          <div>
            <span className="badge">{course.code}</span>
            <h1>{course.headline[0]}<span className="hl">{course.headline[1]}</span>{course.headline[2]}</h1>
            <p>{ui.heroText(publishedUnits.length, totalGames)}</p>
            <div className="hero-cta">
              {first && <Link href={`/${first.slug}/1`} className="btn-big">▶ {ui.startPlaying}</Link>}
              <Link href="/cheatsheets" className="btn-soft">📄 {ui.cheatSheets}</Link>
            </div>
          </div>
          <PlayerStats units={publishedUnits.map((u) => ({ slug: u.slug, letter: u.letter, title: u.title, icon: u.icon }))} />
        </div>
      </section>

      <div className="home">
        <h2 className="section-title">{ui.courseMap}</h2>
        {PHASES.map((p, n) => {
          const list = units.filter((u) => u.phase === p.name);
          if (!list.length) return null;
          return (
            <section key={p.name} className={`phase tone-${p.tone}`} aria-labelledby={`ph-${n}`}>
              <header>
                <h3 id={`ph-${n}`}>{p.name}</h3>
                <p>{p.desc}</p>
              </header>
              <div className="unit-grid">
                {list.map((u) =>
                  "steps" in u && u.steps ? (
                    <Link key={u.letter} href={`/${u.slug}/1`} className="unit-card live">
                      <span className="unit-icon" aria-hidden>{u.pic ? <Pic name={u.pic} /> : u.icon}</span>
                      <span className="unit-body">
                        <small className="unit-letter">{unitLabel(u.letter)}</small>
                        <b>{u.title}</b>
                        <small>{u.blurb}</small>
                        <UnitProgress unit={u.slug} />
                      </span>
                    </Link>
                  ) : (
                    <div key={u.letter} className="unit-card soon" aria-disabled>
                      <span className="unit-icon" aria-hidden>{u.icon}</span>
                      <span className="unit-body"><small className="unit-letter">{unitLabel(u.letter)}</small><b>{u.title}</b><small>{u.blurb}</small></span>
                    </div>
                  ),
                )}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
