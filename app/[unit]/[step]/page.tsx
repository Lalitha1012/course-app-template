import Link from "next/link";
import { Pic } from "@/components/Pics";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ui, unitLabel } from "@/content/ui";
import { getUnit, publishedUnits } from "@/content/course";
import { MarkVisited, UnitProgress, VisitedDot } from "@/components/Progress";

type Params = { unit: string; step: string };

export function generateStaticParams(): Params[] {
  return publishedUnits.flatMap((u) => u.steps.map((_, i) => ({ unit: u.slug, step: String(i + 1) })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { unit, step } = await params;
  const u = getUnit(unit);
  const s = u?.steps[Number(step) - 1];
  return { title: s && u ? `${s.title} · ${unitLabel(u.letter)}` : ui.notFound };
}

export default async function StepPage({ params }: { params: Promise<Params> }) {
  const { unit, step } = await params;
  const u = getUnit(unit);
  const n = Number(step);
  if (!u || !Number.isInteger(n) || n < 1 || n > u.steps.length) notFound();
  const s = u.steps[n - 1];
  const idx = publishedUnits.findIndex((x) => x.slug === u.slug);
  const nextUnit = publishedUnits[idx + 1];

  return (
    <div className="lesson">
      <aside className="side" aria-label={unitLabel(u.letter)} data-noread>
        <Link href="/" className="back">← {ui.allUnits}</Link>
        <p className="side-unit">{u.pic ? <Pic name={u.pic} /> : u.icon} {unitLabel(u.letter)}</p>
        <h2 className="side-title">{u.title}</h2>
        <UnitProgress unit={u.slug} />
        <ol>
          {u.steps.map((st, i) => (
            <li key={i} className={i + 1 === n ? "current" : ""}>
              <Link href={`/${u.slug}/${i + 1}`} aria-current={i + 1 === n ? "step" : undefined} aria-label={`${i + 1}. ${st.title}`}>
                <VisitedDot unit={u.slug} step={i + 1} />
                <span>
                  <b>{st.title}</b>
                  <small>{st.summary}</small>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <Link href={`/${u.slug}/cheatsheet`} className="side-cheat" data-voice="cheatsheet">📄 {ui.unitCheatSheet(u.letter)}</Link>
      </aside>
      <main id="main" className="content" tabIndex={-1}>
        <MarkVisited unit={u.slug} step={n} />
        <div className="step-bar" aria-hidden data-noread>
          {u.steps.map((_, i) => <span key={i} className={i < n ? "done" : ""} />)}
        </div>
        <div className="step-head">
          <span className="step-num" aria-hidden>{n}</span>
          <div>
            <p className="eyebrow">{unitLabel(u.letter)} · {ui.step(n, u.steps.length)}</p>
            <h1>{s.title}</h1>
          </div>
          {(s.pic ?? u.pic) && <Pic name={(s.pic ?? u.pic)!} className="step-pic" />}
        </div>
        <article className="prose">{s.body}</article>
        <nav className="pager" aria-label={`${ui.previous} / ${ui.next}`} data-noread>
          {n > 1 ? <Link href={`/${u.slug}/${n - 1}`} data-voice="prev"><small>{ui.previous}</small>← {u.steps[n - 2].title}</Link> : <span />}
          {n < u.steps.length
            ? <Link className="next" href={`/${u.slug}/${n + 1}`} data-voice="next"><small>{ui.next}</small>{u.steps[n].title} →</Link>
            : nextUnit
              ? <Link className="next" href={`/${nextUnit.slug}/1`} data-voice="next"><small>{ui.unitDone}</small>{nextUnit.pic ? <Pic name={nextUnit.pic} /> : nextUnit.icon} {nextUnit.title} →</Link>
              : <Link className="next" href="/" data-voice="next"><small>{ui.done}</small>{ui.backToMap} ✓</Link>}
        </nav>
      </main>
    </div>
  );
}
