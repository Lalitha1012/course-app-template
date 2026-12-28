import type { PlannedUnit, Unit } from "./types";
import { ui } from "./ui";
import { Walkthrough } from "@/components/visuals/Walkthrough";
import { unitA } from "./unit-a";
import { unitB } from "./unit-b";
import { unitC } from "./unit-c";
import { unitD } from "./unit-d";
import { unitE } from "./unit-e";
import { unitF } from "./unit-f";
import { unitG } from "./unit-g";

export { course, PHASES } from "./course.config";

/**
 * Every unit in course order. To publish a new unit:
 *   1. copy content/_unit-template.tsx to content/unit-x.tsx and fill it in
 *   2. import it above and add it to this list.
 * A unit you haven't written yet can be listed as a "coming soon" card (see the last entry).
 */
export const units: (Unit | PlannedUnit)[] = [
  unitA,
  unitB,
  unitC,
  unitD,
  unitE,
  unitF,
  unitG,
  { letter: "H", title: "Your next unit", phase: "Cybersecurity", blurb: "A unit without content shows up as a dashed card.", icon: "🔜" },
];

/** A unit's walkthrough becomes its first step. */
function withWalkthrough(u: Unit): Unit {
  if (!u.walk) return u;
  const { title, intro, labels, steps } = u.walk;
  return {
    ...u,
    steps: [
      {
        title: ui.watch,
        pic: "eye",
        summary: title,
        body: (
          <>
            <p className="lead">{intro ?? ui.watchIntro}</p>
            <Walkthrough title={title} steps={steps} labels={labels} />
          </>
        ),
      },
      ...u.steps,
    ],
  };
}

export const publishedUnits: Unit[] = units.filter((u): u is Unit => !!u.steps).map(withWalkthrough);

export function getUnit(slug: string): Unit | undefined {
  return publishedUnits.find((u) => u.slug === slug);
}
