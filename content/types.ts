import type { ReactNode } from "react";
import type { WLabels, WStep } from "@/components/visuals/Walkthrough";
import type { PicName } from "./generated";
import type { PHASES } from "./course.config";

export type { PicName };
export type Phase = (typeof PHASES)[number]["name"];

export type Step = {
  title: string;
  /** Short line shown in the sidebar */
  summary: string;
  body: ReactNode;
  /** optional 3D picture name (public/pics) shown next to the step title */
  pic?: PicName;
};

export type CheatSection = {
  title: string;
  /** [term, meaning] rows */
  items?: [string, string][];
  /** optional code sample, formula or example sentences */
  code?: string;
  /** label on the code box; defaults to course.codeLabel */
  codeLabel?: string;
  /** optional bullet tips */
  tips?: string[];
};

export type Unit = {
  /** Letter used in the course map, e.g. "C". Use "0" for a "Start here" unit. */
  letter: string;
  /** URL segment, e.g. "loops" → /loops/1 */
  slug: string;
  title: string;
  phase: Phase;
  blurb: string;
  /** emoji shown on badges */
  icon: string;
  /** 3D picture name (public/pics) used as the unit's art */
  pic?: PicName;
  /** Animated walkthrough. It becomes step 1, "Watch it happen". */
  walk?: { title: string; intro?: string; labels?: WLabels; steps: WStep[] };
  steps: Step[];
  cheatsheet: CheatSection[];
};

/** Units without content yet still appear on the course map as "coming soon" cards. */
export type PlannedUnit = { letter: string; title: string; phase: Phase; blurb: string; icon: string; slug?: undefined; steps?: undefined };
