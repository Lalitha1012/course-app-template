import type { Unit } from "./types";
import { LabGame } from "@/components/lab/LabGame";
import { Code } from "@/components/DataTable";
import { Acronym, Callout, Compare } from "@/components/Blocks";
import { BlanksGame, BlitzGame, OrderGame, QuizGame, SortGame, TypeGame } from "@/components/game/Games";

const LINES = ["int sum = 0;", "for (int i = 1; i <= 3; i++) {", "    sum = sum + i;", "}", "System.out.println(sum);"];
const program = (...hot: number[]) => ({ name: "Sum.java", lines: LINES, hot });
const memory = (i: number | null, sum: number, changed?: "i" | "sum") => [{
  id: "memory", name: "variables", tone: 2, badge: "", cols: ["name", "value"],
  rows: i === null ? [["sum", sum]] : [["sum", sum], ["i", i]],
  marks: (changed === "sum" ? ["chg"] : changed === "i" ? [undefined, "chg"] : []) as ("chg" | undefined)[],
}];

/** SAMPLE UNIT: Java. Shows a program with the running line lit up and the variables beside it. */
export const unitB: Unit = {
  letter: "B",
  slug: "java-for-loops",
  title: "for Loops in Java",
  phase: "Java",
  icon: "☕",
  pic: "cycle",
  blurb: "Repeat work without repeating code: start, check, body, update.",
  walk: {
    title: "Adding 1 + 2 + 3, line by line",
    labels: { program: "PROGRAM", tables: "MEMORY", result: "CONSOLE" },
    steps: [
      { title: "sum starts at 0", tag: "START", program: program(1), tables: memory(null, 0, "sum"), result: null, body: <p>Line 1 creates a box in memory called <code>sum</code> and puts 0 in it.</p> },
      { title: "The loop sets i = 1", tag: "CHECK", tagTone: "gold", program: program(2), tables: memory(1, 0, "i"), result: null, chip: "1 <= 3 is true", body: <p>The loop creates <code>i</code>, then asks: is <code>i &lt;= 3</code>? Yes, so the body runs.</p> },
      { title: "First pass", tag: "BODY", tagTone: "teal", program: program(3), tables: memory(1, 1, "sum"), result: null, body: <p><code>sum + i</code> is 0 + 1. The new value, 1, replaces the old one.</p> },
      { title: "Second pass", tag: "BODY", tagTone: "teal", program: program(2, 3), tables: memory(2, 3, "sum"), result: null, chip: "2 <= 3 is true", body: <p><code>i++</code> makes i 2. The check passes again, and sum becomes 1 + 2 = <b>3</b>.</p> },
      { title: "Third pass", tag: "BODY", tagTone: "teal", program: program(2, 3), tables: memory(3, 6, "sum"), result: null, chip: "3 <= 3 is true", body: <p>i is 3 and sum becomes 3 + 3 = <b>6</b>.</p> },
      { title: "The check fails", tag: "CHECK", tagTone: "red", program: program(2), tables: memory(4, 6, "i"), result: null, chip: "4 <= 3 is false", body: <p><code>i++</code> makes i 4. Now the check is false, so Java jumps past the closing brace.</p> },
      { title: "Print the answer", tag: "OUTPUT", tagTone: "violet", program: program(5), tables: memory(null, 6), result: { cols: ["output"], rows: [["6"]] }, links: [["memory", 0, "result", 0]], body: <p>The loop is over, so <code>i</code> is gone. <code>sum</code> was created outside the loop, so it is still here to print.</p> },
    ],
  },
  steps: [
    {
      title: "Parts of a for loop", summary: "Start; check; update", pic: "gear",
      body: (
        <>
          <Code label="JAVA">{`for (int i = 0; i < 5; i++) {
    System.out.println("Lap " + i);   // Lap 0 ... Lap 4
}`}</Code>
          <Acronym letters={[["1", "Start", "int i = 0 runs once"], ["2", "Check", "i < 5 runs before every pass"], ["3", "Body", "the code in { }"], ["4", "Update", "i++ runs after the body"]]} />
          <OrderGame id="B-order" title="What runs when?" prompt="Tap the parts of one loop pass in the order Java runs them." steps={["int i = 0", "i < 5", "body { }", "i++"]} />
          <BlanksGame id="B-blanks" title="Finish the loop" label="JAVA" puzzles={[
            { goal: "Print 1 to 10.", template: "for (int i = ___; i ___ 10; ___) {\n    System.out.println(i);\n}", answers: ["1", "<=", "i++"], decoys: ["0", "<", "i--"] },
            { goal: "Count down 3, 2, 1.", template: "for (int i = 3; i ___ 0; ___) {\n    System.out.println(i);\n}", answers: [">", "i--"], decoys: ["<", "i++", "=="] },
          ]} />
        </>
      ),
    },
    {
      title: "Off by one", summary: "< or <= ?", pic: "warning",
      body: (
        <>
          <Compare head={["Loop", "Values of i", "Passes"]} rows={[["i = 0; i < 5", "0 1 2 3 4", "5"], ["i = 0; i <= 5", "0 1 2 3 4 5", "6"], ["i = 1; i < 5", "1 2 3 4", "4"]]} />
          <Callout icon="!"><b>Arrays start at 0.</b> Use <code>i &lt; arr.length</code>. With <code>&lt;=</code> the last pass throws an ArrayIndexOutOfBoundsException.</Callout>
          <TypeGame id="B-count" title="Count the passes" label="JAVA" questions={[
            { q: "How many times does the body run?", code: "for (int i = 0; i < 4; i++) { }", answers: ["4", "four"] },
            { q: "How many times does the body run?", code: "for (int i = 2; i <= 6; i++) { }", answers: ["5", "five"], why: "2, 3, 4, 5, 6" },
            { q: "How many times does the body run?", code: "for (int i = 0; i < 10; i += 5) { }", answers: ["2", "two"], why: "0 and 5" },
          ]} />
        </>
      ),
    },
    {
      title: "Lab: write a loop", summary: "Write it, test it", pic: "laptop",
      body: (
        <>
          <p className="lead">Real Java runs in this page. Press <b>Run</b> to see what <code>main</code> prints, and <b>Check my code</b> to run the tests.</p>
          <LabGame id="B-lab" title="Add up the even numbers" lang="java"
            goal={<>Finish <code>sumEven(n)</code>. It returns the sum of the even numbers from 1 to n. For 6, that is 2 + 4 + 6 = 12.</>}
            starter={`public class Main {
    static int sumEven(int n) {
        int sum = 0;
        // write a for loop here
        return sum;
    }

    public static void main(String[] args) {
        System.out.println(sumEven(6));
    }
}`}
            solution={`public class Main {
    static int sumEven(int n) {
        int sum = 0;
        for (int i = 2; i <= n; i += 2) {
            sum += i;
        }
        return sum;
    }

    public static void main(String[] args) {
        System.out.println(sumEven(6));
    }
}`}
            tests={[
              { name: "The example", call: "sumEven(6)", expect: "12" },
              { name: "n is odd", call: "sumEven(5)", expect: "6" },
              { name: "Nothing to add", call: "sumEven(1)", expect: "0" },
              { call: "sumEven(100)", expect: "2550", hidden: true },
              { call: "sumEven(0)", expect: "0", hidden: true },
            ]} />
          <Callout icon="💡"><b>Two ways work.</b> Count by twos with <code>i += 2</code>, or visit every number and keep the ones where <code>i % 2 == 0</code>.</Callout>
        </>
      ),
    },
    {
      title: "Practice arena", summary: "Test yourself", pic: "trophy",
      body: (
        <>
          <SortGame id="B-sort" title="Does it end?" buckets={["Ends", "Never ends"]} items={[["for (int i = 0; i < 3; i++)", 0], ["while (true) with no break", 1], ["for (int i = 5; i > 0; i--)", 0], ["int i = 0; while (i < 3) with no i++", 1]]} />
          <BlitzGame id="B-blitz" statements={[["The start part runs once.", true], ["The check runs after the body the first time.", false, "it runs before the body"], ["A for loop can run zero times.", true], ["i++ adds 1 to i.", true], ["i can be used after the loop if it was declared inside for ( ).", false, "it only exists in the loop"]]} />
          <QuizGame id="B-boss" questions={[
            { q: "What does for (int i = 0; i < 0; i++) do?", options: ["Runs once", "Runs forever", "Does not compile", "Runs zero times"], answer: 3, why: "The check is false right away." },
            { q: "Which loop visits every item of int[] a?", options: ["i = 1; i <= a.length", "i = 0; i < a.length", "i = 0; i <= a.length", "i = 1; i < a.length"], answer: 1 },
            { q: "sum is 0. After for (int i = 1; i <= 4; i++) sum += i; what is sum?", options: ["10", "4", "6", "15"], answer: 0, why: "1 + 2 + 3 + 4" },
          ]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "Shape", codeLabel: "JAVA", code: "for (start; check; update) {\n    // body\n}" },
    { title: "Patterns", codeLabel: "JAVA", code: "for (int i = 0; i < a.length; i++) { }  // by index\nfor (int x : a) { }                     // each item\nfor (int i = n; i > 0; i--) { }         // count down" },
    { title: "Watch out", tips: ["< stops one earlier than <=", "No update means the loop may never end", "i disappears after the loop"] },
  ],
};
