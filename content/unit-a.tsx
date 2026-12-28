import type { Unit } from "./types";
import { LabGame } from "@/components/lab/LabGame";
import { Callout, Cards, Compare, Def } from "@/components/Blocks";
import { PicCards } from "@/components/Pics";
import { DataShape } from "@/components/visuals/DataShape";
import { BlitzGame, MatchGame, OrderGame, QuizGame, TypeGame } from "@/components/game/Games";

/** SAMPLE UNIT: data structures. Shows DataShape inside a walkthrough. */
export const unitA: Unit = {
  letter: "A",
  slug: "stacks",
  title: "Stacks: Last In, First Out",
  phase: "Data Structures",
  icon: "🥞",
  pic: "books",
  blurb: "Push, pop and peek, and why your browser's Back button is a stack.",
  walk: {
    title: "How the Back button remembers",
    labels: { stage: "STACK", app: "BROWSER" },
    steps: [
      {
        title: "An empty stack", tag: "CONCEPT",
        stage: <DataShape kind="stack" items={[]} caption="Nothing visited before this page" />,
        app: { url: "home.com", title: "Home", sub: "You just opened the browser", empty: "Back button is off" },
        body: <><p>You open your browser on <b>Home</b>. There is no earlier page, so Back has nowhere to go.</p><p>The browser keeps the pages you leave in a <b>stack</b>.</p></>,
      },
      {
        title: "Push: Home goes in", tag: "PUSH", tagTone: "green", code: 'back.push("Home")',
        stage: <DataShape kind="stack" items={["Home"]} marks={["new"]} caption="Top of the stack: Home" />,
        app: { url: "news.com", title: "News", cards: [{ title: "Back goes to", right: "Home", icon: "←" }] }, chip: "Back is on",
        body: <><p>You click a link to <b>News</b>. The page you left is <b>pushed</b> onto the stack.</p></>,
      },
      {
        title: "Push again: News on top", tag: "PUSH", tagTone: "green", code: 'back.push("News")',
        stage: <DataShape kind="stack" items={["Home", "News"]} marks={[undefined, "new"]} caption="Top of the stack: News" />,
        app: { url: "sports.com", title: "Sports", cards: [{ title: "Back goes to", right: "News", icon: "←" }] },
        body: <><p>Now you open <b>Sports</b>. News lands <b>on top of</b> Home. Only the top item can be reached.</p></>,
      },
      {
        title: "Pop: the newest comes out first", tag: "POP", tagTone: "red", code: 'page = back.pop()   // "News"',
        stage: <DataShape kind="stack" items={["Home", "News"]} marks={["hot", "out"]} caption="News leaves. Home is the new top." />,
        app: { url: "news.com", title: "News", cards: [{ title: "Back goes to", right: "Home", icon: "←" }] }, chip: "You pressed Back",
        body: <><p>You press Back. The browser <b>pops</b> the top item, News, and shows it.</p><p>News went in last and came out first: <b>LIFO</b>, last in, first out.</p></>,
      },
    ],
  },
  steps: [
    {
      title: "Three moves", summary: "push, pop, peek", pic: "bricks",
      body: (
        <>
          <Def term="A stack">is a collection where you add and remove only at one end, called the top.</Def>
          <Cards items={[["push(x)", "Put x on the top."], ["pop()", "Take the top item off and return it."], ["peek()", "Look at the top item without removing it."]]} />
          <DataShape kind="stack" items={["A", "B", "C"]} marks={[undefined, undefined, "hot"]} caption="A went in first, C went in last. peek() returns C." />
          <Callout icon="⚡"><b>All three are O(1).</b> They touch only the top, so they take the same time with 10 items or 10 million.</Callout>
          <TypeGame id="A-trace" title="What comes out?" label="PSEUDOCODE" questions={[
            { q: "What does the last line return?", code: "push(4)\npush(7)\npop()", answers: ["7"], why: "7 went in last." },
            { q: "What does the last line return?", code: "push(4)\npush(7)\npop()\npush(9)\npeek()", answers: ["9"], why: "9 is the new top." },
            { q: "What does the last line return?", code: "push(1)\npush(2)\npush(3)\npop()\npop()\npop()", answers: ["1"], why: "They come out 3, 2, 1." },
          ]} />
        </>
      ),
    },
    {
      title: "Stack or queue?", summary: "LIFO vs. FIFO", pic: "balance",
      body: (
        <>
          <Compare head={["", "Stack", "Queue"]} rows={[["Order", "Last in, first out", "First in, first out"], ["Real life", "Pile of plates", "Line at a shop"], ["In software", "Undo, Back button, function calls", "Print jobs, messages"]]} />
          <DataShape kind="queue" items={["Ana", "Ben", "Cy"]} marks={["out"]} caption="In a queue, Ana arrived first, so Ana leaves first." />
          <PicCards items={[["cycle", "Undo", "Each edit is pushed. Undo pops the latest."], ["chains", "Function calls", "Each call goes on the call stack and leaves when it returns."], ["puzzle", "Matching brackets", "Push every ( and pop at every )."]]} />
        </>
      ),
    },
    {
      title: "Lab: build a stack", summary: "Write it, test it", pic: "laptop",
      body: (
        <>
          <p className="lead">Real Java runs in this page. Fill in the methods, then press <b>Check my code</b>.</p>
          <LabGame id="A-lab" title="Build a stack" lang="java"
            goal={<>Finish <code>push</code>, <code>pop</code> and <code>isEmpty</code>. The items live in an array, and <code>size</code> counts them.</>}
            starter={`class IntStack {
    private int[] items = new int[100];
    private int size = 0;

    void push(int x) {
        // put x on top
    }

    int pop() {
        // take the top item off and return it
        return -1;
    }

    boolean isEmpty() {
        return true;
    }
}`}
            solution={`class IntStack {
    private int[] items = new int[100];
    private int size = 0;

    void push(int x) {
        items[size] = x;
        size++;
    }

    int pop() {
        size--;
        return items[size];
    }

    boolean isEmpty() {
        return size == 0;
    }
}`}
            tests={[
              { name: "One item", setup: "IntStack s = new IntStack(); s.push(4);", call: "s.pop()", expect: "4" },
              { name: "Last in, first out", setup: "IntStack s = new IntStack(); s.push(4); s.push(7);", call: "s.pop()", expect: "7" },
              { name: "Down to the first item", setup: "IntStack s = new IntStack(); s.push(1); s.push(2); s.push(3); s.pop(); s.pop();", call: "s.pop()", expect: "1" },
              { name: "Not empty after a push", setup: "IntStack s = new IntStack(); s.push(4);", call: "s.isEmpty()", expect: "false" },
              { setup: "IntStack s = new IntStack(); s.push(5); s.pop();", call: "s.isEmpty()", expect: "true", hidden: true },
              { setup: "IntStack s = new IntStack(); s.push(5); s.pop(); s.push(8); s.push(9);", call: "s.pop() + s.pop()", expect: "17", hidden: true },
            ]} />
          <Cards items={[["Stuck on push?", <>The next free place is <code>items[size]</code>.</>], ["Stuck on pop?", <>Make <code>size</code> smaller first. The top item is then at <code>items[size]</code>.</>]]} />
        </>
      ),
    },
    {
      title: "Practice arena", summary: "Test yourself", pic: "trophy",
      body: (
        <>
          <MatchGame id="A-match" pairs={[["push", "Add to the top"], ["pop", "Remove from the top"], ["peek", "Look at the top only"], ["LIFO", "Last in, first out"], ["FIFO", "First in, first out"]]} />
          <OrderGame id="A-order" prompt="push(1), push(2), push(3), then pop until empty. Tap the values in the order they come out." steps={["3", "2", "1"]} />
          <BlitzGame id="A-blitz" statements={[["A stack removes the newest item first.", true], ["peek() removes the top item.", false, "it only looks"], ["Undo is a good use of a stack.", true], ["push gets slower as the stack grows.", false, "it is O(1)"], ["A line at a shop is a stack.", false, "it is a queue"]]} />
          <QuizGame id="A-boss" questions={[
            { q: "Which item can you reach directly in a stack?", options: ["The first one added", "The middle one", "The top one", "Any of them"], answer: 2 },
            { q: "What happens if you pop an empty stack?", options: ["It is an error, so check first", "You get the last item again", "The stack grows", "Nothing can go wrong"], answer: 0, why: "This is called underflow. Check isEmpty() first." },
            { q: "Checking that brackets match needs...", options: ["a queue", "a stack", "a sorted array", "a tree"], answer: 1 },
          ]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "Operations", items: [["push(x)", "Add to the top, O(1)"], ["pop()", "Remove and return the top, O(1)"], ["peek()", "Return the top, O(1)"], ["isEmpty()", "Is anything left?"]] },
    { title: "In Java", codeLabel: "JAVA", code: "Deque<Integer> s = new ArrayDeque<>();\ns.push(4);\ns.push(7);\nint top = s.pop();   // 7" },
    { title: "Remember", tips: ["LIFO: last in, first out", "Check isEmpty() before pop()", "Use it for undo, brackets and call stacks"] },
  ],
};
