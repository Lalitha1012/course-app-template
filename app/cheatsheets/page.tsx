import Link from "next/link";
import { Pic } from "@/components/Pics";
import type { Metadata } from "next";
import { ui, unitLabel } from "@/content/ui";
import { publishedUnits } from "@/content/course";

export const metadata: Metadata = { title: ui.cheatSheets };

export default function CheatSheets() {
  const list = publishedUnits.filter((u) => u.cheatsheet?.length);
  return (
    <main id="main" className="home" tabIndex={-1}>
      <h1 className="section-title big">📄 {ui.cheatSheets}</h1>
      <p className="hint">{ui.cheatIntro}</p>
      <div className="unit-grid">
        {list.map((u) => (
          <Link key={u.slug} href={`/${u.slug}/cheatsheet`} className="unit-card live tone-violet">
            <span className="unit-icon" aria-hidden>{u.pic ? <Pic name={u.pic} /> : u.icon}</span>
            <span className="unit-body">
              <small className="unit-letter">{unitLabel(u.letter)}</small>
              <b>{u.title}</b>
              <small>{ui.cheatSections(u.cheatsheet.length)}</small>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
