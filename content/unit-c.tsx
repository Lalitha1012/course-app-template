import type { Unit } from "./types";
import { LabGame } from "@/components/lab/LabGame";
import { Callout, Cards, Steps } from "@/components/Blocks";
import { FlowMap } from "@/components/visuals/FlowMap";
import { BlanksGame, BlitzGame, MatchGame, QuizGame } from "@/components/game/Games";

const LINES = ["let likes = 0;", 'const btn = document.querySelector("#like");', "", 'btn.addEventListener("click", () => {', "  likes = likes + 1;", "  btn.textContent = `Likes: ${likes}`;", "});"];
const program = (...hot: number[]) => ({ name: "app.js", lines: LINES, hot });
const vars = (n: number, changed = false) => [{ id: "vars", name: "variables", tone: 1, badge: "", cols: ["name", "value"], rows: [["likes", n]], marks: (changed ? ["chg"] : []) as "chg"[] }];
const page = (label: string, sub: string, changed = false) => ({ url: "photos.app", title: "Beach photo", sub, cards: [{ title: label, icon: "👍", mark: changed ? ("chg" as const) : undefined }] });

/** SAMPLE UNIT: JavaScript. Shows code + variables + a web page that changes, a FlowMap, and labs with test cases (LabGame). */
export const unitC: Unit = {
  letter: "C",
  slug: "js-click-events",
  title: "Click Events in JavaScript",
  phase: "JavaScript",
  icon: "👆",
  pic: "bolt",
  blurb: "Make a page react: listen for a click, change a variable, update the screen.",
  walk: {
    title: "What a Like button does",
    labels: { program: "JAVASCRIPT", tables: "MEMORY", app: "WEB PAGE" },
    steps: [
      { title: "The page loads", tag: "SETUP", program: program(1, 2), tables: vars(0, true), app: page("Like", "No clicks yet"), body: <><p>JavaScript runs from the top. <code>likes</code> starts at 0, and <code>btn</code> now points at the button on the page.</p></> },
      { title: "Start listening", tag: "LISTEN", tagTone: "gold", program: program(4), tables: vars(0), app: page("Like", "Waiting for a click"), chip: "nothing happens yet", body: <><p><code>addEventListener</code> says: when a click happens, run this function.</p><p>The function is <b>saved</b> for later. Lines 5 and 6 have not run.</p></> },
      { title: "Click! The variable changes", tag: "EVENT", tagTone: "teal", program: program(5), tables: vars(1, true), app: page("Like", "Clicked, but still says Like"), chip: "click", body: <><p>The browser calls the function. <code>likes</code> is now 1.</p><p>The page looks the same. Changing a variable <b>does not</b> change the screen.</p></> },
      { title: "The page updates", tag: "UPDATE", tagTone: "green", program: program(6), tables: vars(1), app: page("Likes: 1", "The text was replaced", true), body: <p>Setting <code>textContent</code> is what changes the screen. Every click now repeats lines 5 and 6.</p> },
    ],
  },
  steps: [
    {
      title: "Listen, change, show", summary: "The three-part pattern", pic: "megaphone",
      body: (
        <>
          <Steps items={[["Find", <>Get the element with <code>querySelector</code>.</>], ["Listen", <>Attach a function with <code>addEventListener</code>.</>], ["Show", <>Write the new value to the page with <code>textContent</code>.</>]]} />
          <Callout icon="!"><b>Pass the function, don&apos;t call it.</b> Write <code>addEventListener(&quot;click&quot;, save)</code>, not <code>save()</code>. With the brackets it runs right away.</Callout>
          <BlanksGame id="C-blanks" title="Wire up the button" label="JAVASCRIPT" puzzles={[
            { goal: "Run save when the button is clicked.", template: 'btn.___("___", ___);', answers: ["addEventListener", "click", "save"], decoys: ["save()", "querySelector", "onclick"] },
            { goal: "Show the score on the page.", template: 'const box = document.___("#score");\nbox.___ = score;', answers: ["querySelector", "textContent"], decoys: ["addEventListener", "console.log"] },
          ]} />
        </>
      ),
    },
    {
      title: "The life of a click", summary: "From finger to screen", pic: "target",
      body: (
        <FlowMap title="The life of a click" width={760} height={250}
          nodes={[
            { id: "you", label: "You", sub: "tap the button", kind: "user", x: 20, y: 70 },
            { id: "browser", label: "Browser", sub: "notices the click", kind: "browser", x: 220, y: 70, w: 130 },
            { id: "fn", label: "Your function", sub: "changes likes", kind: "gear", x: 430, y: 70, w: 130 },
            { id: "page", label: "The page", sub: "shows the new text", kind: "phone", x: 620, y: 70, w: 126 },
          ]}
          wires={[["you", "browser", "tap"], ["browser", "fn", "event"], ["fn", "page", "text"]]}
          steps={[
            { at: "you", carry: "tap", title: "You tap", body: <p>Mouse, finger or the Enter key: all of them count as a click on a button.</p> },
            { at: "browser", carry: "event", title: "The browser makes an event", body: <p>It builds an event object with details such as which element was clicked.</p> },
            { at: "fn", carry: "likes = 1", title: "Your function runs", body: <p>The browser calls every function that is listening for this click.</p> },
            { at: "page", carry: "Likes: 1", title: "The screen is redrawn", body: <p>When your function finishes, the browser draws the new text.</p> },
          ]} />
      ),
    },
    {
      title: "Lab: count the clicks", summary: "Write it, test it", pic: "laptop",
      body: (
        <>
          <p className="lead">This editor runs real JavaScript. Change the code, press <b>Run</b> to see the output, then <b>Check my code</b>.</p>
          <LabGame id="C-lab1" title="Three clicks" lang="javascript"
            goal={<>Each click should add 1. Make three clicks print Likes: 1, Likes: 2 and Likes: 3.</>}
            starter={`let likes = 0;

function onClick() {
    // add 1 to likes here
    console.log(\`Likes: \${likes}\`);
}

// pretend the user clicks three times
onClick();
onClick();
onClick();`}
            solution={`let likes = 0;

function onClick() {
    likes++;
    console.log(\`Likes: \${likes}\`);
}

// pretend the user clicks three times
onClick();
onClick();
onClick();`}
            tests={[{ name: "What the program prints", expect: "Likes: 1\nLikes: 2\nLikes: 3" }]} />
          <LabGame id="C-lab2" title="The right label" lang="javascript"
            goal={<>Finish <code>label(likes)</code>. It returns the text for the button: <code>Like</code> for 0, <code>1 like</code> for 1, and <code>5 likes</code> for 5.</>}
            starter={`function label(likes) {
    return "Like";
}

console.log(label(5));`}
            solution={`function label(likes) {
    if (likes === 0) return "Like";
    if (likes === 1) return "1 like";
    return \`\${likes} likes\`;
}

console.log(label(5));`}
            tests={[
              { name: "No likes yet", call: "label(0)", expect: "Like" },
              { name: "One like", call: "label(1)", expect: "1 like" },
              { name: "Many likes", call: "label(5)", expect: "5 likes" },
              { call: "label(1200)", expect: "1200 likes", hidden: true },
            ]} />
        </>
      ),
    },
    {
      title: "Practice arena", summary: "Test yourself", pic: "trophy",
      body: (
        <>
          <MatchGame id="C-match" pairs={[["querySelector", "Find an element on the page"], ["addEventListener", "Run a function when something happens"], ["textContent", "The text inside an element"], ["let", "A variable that can change"], ["const", "A variable that can't be reassigned"]]} />
          <BlitzGame id="C-blitz" statements={[["Changing a variable updates the page by itself.", false, "you must write to the page"], ["A listener can run many times.", true], ["#like finds the element with id=\"like\".", true], ["The function runs when addEventListener is called.", false, "it runs when the event happens"]]} />
          <QuizGame id="C-boss" questions={[
            { q: "Which line is correct?", options: ['btn.addEventListener("click", save())', 'btn.addEventListener("click", save)', 'btn.listen("click", save)', 'btn.addEventListener(save, "click")'], answer: 1 },
            { q: "likes is 4. The user clicks, but the page still shows 4. What is missing?", options: ["A second button", "A loop", "Setting textContent", "A page reload"], answer: 2 },
            { q: 'Which finds <p id="msg">?', options: ['querySelector("#msg")', 'querySelector(".msg")', 'querySelector("msg")', 'querySelector("id=msg")'], answer: 0 },
          ]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "The pattern", codeLabel: "JAVASCRIPT", code: 'const btn = document.querySelector("#like");\nbtn.addEventListener("click", () => {\n  likes++;\n  btn.textContent = `Likes: ${likes}`;\n});' },
    { title: "Finding elements", items: [["#id", "One element by id"], [".name", "Elements by class"], ["tag", "Elements by tag, e.g. button"]] },
    { title: "Watch out", tips: ["Pass save, not save()", "A variable change is not a page change", "querySelector returns null if nothing matches"] },
  ],
};
