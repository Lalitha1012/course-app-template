import Link from "next/link";
import { Pic } from "@/components/Pics";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ui, unitLabel } from "@/content/ui";
import { Code } from "@/components/DataTable";
import { getUnit, publishedUnits } from "@/content/course";
import { PrintButton } from "@/components/PrintButton";

type Params = { unit: string };

export function generateStaticParams(): Params[] {
  return publishedUnits.filter((u) => u.cheatsheet?.length).map((u) => ({ unit: u.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const u = getUnit((await params).unit);
  return { title: u ? `${ui.cheatSheet} · ${u.title}` : ui.notFound };
}

export default async function CheatSheetPage({ params }: { params: Promise<Params> }) {
  const u = getUnit((await params).unit);
  if (!u || !u.cheatsheet?.length) notFound();
  return (
    <main id="main" className="cheat-page" tabIndex={-1}>
      <div className="cheat-actions" data-noread>
        <Link href={`/${u.slug}/1`} className="back">← {ui.backToLesson}</Link>
        <Link href="/cheatsheets" className="back">{ui.allCheatSheets}</Link>
        <PrintButton />
      </div>
      <header className="cheat-head">
        <span className="cheat-icon" aria-hidden>{u.pic ? <Pic name={u.pic} /> : u.icon}</span>
        <div>
          <p className="eyebrow">{ui.cheatSheet} · {unitLabel(u.letter)}</p>
          <h1>{u.title}</h1>
        </div>
      </header>
      <div className="cheat-grid">
        {u.cheatsheet.map((sec, i) => (
          <section key={i} className="cheat-card">
            <h2>{sec.title}</h2>
            {sec.items && (
              <dl>
                {sec.items.map(([k, v], j) => <div key={j}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            )}
            {sec.code && <Code label={sec.codeLabel}>{sec.code}</Code>}
            {sec.tips && <ul className="tips">{sec.tips.map((t, j) => <li key={j}>{t}</li>)}</ul>}
          </section>
        ))}
      </div>
    </main>
  );
}
