import type { Unit } from "./types";
import { Callout, Def } from "@/components/Blocks";
import { LabGame } from "@/components/lab/LabGame";
import { BlitzGame, MatchGame, QuizGame } from "@/components/game/Games";

/**
 * BLANK UNIT. Copy to content/unit-x.tsx, rename unitX, replace every [bracket],
 * then add it to the list in content/course.tsx.
 */
export const unitX: Unit = {
  letter: "X", // unique
  slug: "short-topic-name", // unique, becomes the web address
  title: "[Unit title]",
  phase: "Java", // one of PHASES in course.config.ts
  icon: "📘",
  pic: "books", // a picture name from public/pics
  blurb: "[One sentence: what students will be able to do.]",
  walk: {
    title: "[A small real situation]",
    labels: { program: "CODE", tables: "MEMORY", result: "OUTPUT" },
    // 4 to 7 steps. Each step changes ONE thing. Use any mix of program, tables, stage, result, app.
    steps: [
      {
        title: "[What happens in this step]",
        tag: "CONCEPT",
        program: { name: "[file name]", lines: ["[line 1]", "[line 2]"], hot: [1] },
        tables: [{ id: "vars", name: "variables", badge: "", cols: ["name", "value"], rows: [["x", 1]], marks: ["chg"] }],
        result: null,
        body: <p>[Two or three short sentences: what changed and why.]</p>,
      },
    ],
  },
  steps: [
    {
      title: "[Main idea]",
      summary: "[3 to 5 words]",
      pic: "bulb",
      body: (
        <>
          <Def term="[Term]">[plain definition].</Def>
          <Callout icon="!">[The mistake most students make, and how to avoid it.]</Callout>
          {/* A picture (DataShape, MiniChart, FlowMap, PicCards, Scene) and one game. */}
        </>
      ),
    },
    {
      title: "Lab: [what they build]",
      summary: "Write it, test it",
      pic: "laptop",
      body: (
        <LabGame id="X-lab" title="[Short title]" lang="java"
          goal={<>[What the code must do, with one example.]</>}
          starter={`public class Main {
    static int twice(int n) {
        return 0;
    }
}`}
          solution={`public class Main {
    static int twice(int n) {
        return n * 2;
    }
}`}
          tests={[
            { name: "The example", call: "twice(4)", expect: "8" },
            { name: "Zero", call: "twice(0)", expect: "0" },
            { call: "twice(-3)", expect: "-6", hidden: true },
          ]} />
      ),
    },
    {
      title: "Practice arena",
      summary: "Test yourself",
      pic: "trophy",
      body: (
        <>
          <MatchGame id="X-match" pairs={[["[term 1]", "[meaning 1]"], ["[term 2]", "[meaning 2]"]]} />
          <BlitzGame id="X-blitz" statements={[["[A true statement.]", true], ["[A false statement.]", false, "[why it is false]"]]} />
          <QuizGame id="X-boss" questions={[{ q: "[Question?]", options: ["[wrong]", "[right]", "[wrong]", "[wrong]"], answer: 1, why: "[short reason]" }]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "[Key terms]", items: [["[term]", "[meaning]"]] },
    { title: "[Patterns]", code: "[code to remember]" },
    { title: "Watch out", tips: ["[tip]"] },
  ],
};
