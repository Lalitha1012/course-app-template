import type { Unit } from "./types";
import { LabGame } from "@/components/lab/LabGame";
import { Callout, Def, Steps } from "@/components/Blocks";
import { Code, DataTable } from "@/components/DataTable";
import { Scene } from "@/components/Pics";
import { MiniChart } from "@/components/visuals/MiniChart";
import { BlanksGame, BlitzGame, QuizGame, SortGame, TypeGame } from "@/components/game/Games";

const DAYS: [string, number][] = [["Mon", 20], ["Tue", 22], ["Wed", 18], ["Thu", 24], ["Fri", 116]];
const FIXED: [string, number][] = [...DAYS.slice(0, 4), ["Fri", 16]];
const table = (rows: [string, number][], mark?: "pick" | "err" | "chg") => [{ id: "sales", name: "sales.csv", tone: 0, cols: ["day", "cups"], rows, marks: (mark === "pick" ? rows.map(() => "pick") : [undefined, undefined, undefined, undefined, mark]) as ("pick" | "err" | "chg" | undefined)[] }];

/** SAMPLE UNIT: data analysis. Shows a table, a chart and a result that change together. */
export const unitD: Unit = {
  letter: "D",
  slug: "averages-and-outliers",
  title: "Averages and Outliers",
  phase: "Data Analysis",
  icon: "📊",
  pic: "chart",
  blurb: "Mean, median, and how one strange number can fool you.",
  walk: {
    title: "Is 40 cups a normal day?",
    labels: { tables: "DATA", stage: "CHART", result: "SUMMARY" },
    steps: [
      { title: "Start with a question", tag: "QUESTION", tables: table(DAYS), result: null, body: <><p>A coffee cart sold these cups last week. The owner asks: how many cups do we sell on a <b>typical</b> day?</p></> },
      { title: "Take the mean", tag: "CALCULATE", tagTone: "teal", codeLabel: "PYTHON", code: 'sales["cups"].mean()', tables: table(DAYS, "pick"), result: { cols: ["measure", "cups"], rows: [["mean", 40]] }, body: <p>Add them up and divide by 5: 200 / 5 = <b>40</b>. But look at the rows. Four of the five days are near 20.</p> },
      { title: "Look at a chart", tag: "PROBLEM", tagTone: "red", tables: table(DAYS, "err"), stage: <MiniChart data={DAYS} hot={[4]} refLine={{ value: 40, label: "mean" }} />, chip: "Friday is far away", body: <p>The chart shows it at once. Friday is an <b>outlier</b>, and it drags the mean above every other day.</p> },
      { title: "Compare with the median", tag: "CALCULATE", tagTone: "teal", codeLabel: "PYTHON", code: 'sales["cups"].median()', tables: table(DAYS), result: { cols: ["measure", "cups"], rows: [["mean", 40], ["median", 22]], marks: ["fade", "new"] }, body: <p>Sort the values: 18, 20, <b>22</b>, 24, 116. The middle one is 22. One huge value barely moves it.</p> },
      { title: "Check the source, then fix", tag: "FIX", tagTone: "green", tables: table(FIXED, "chg"), stage: <MiniChart data={FIXED} hot={[4]} refLine={{ value: 20, label: "mean" }} />, result: { cols: ["measure", "cups"], rows: [["mean", 20], ["median", 20]] }, body: <p>The paper log says Friday was 16, typed as 116. With the fix, mean and median agree: <b>about 20 cups</b>. Never delete an outlier just because it looks odd. Find out why first.</p> },
    ],
  },
  steps: [
    {
      title: "Mean and median", summary: "Two kinds of typical", pic: "balance",
      body: (
        <>
          <Def term="Mean">is the total divided by how many values there are.</Def>
          <Def term="Median">is the middle value after sorting. With two middle values, take the number halfway between them.</Def>
          <DataTable caption="Tips in one shift" columns={["tip"]} rows={[["$2"], ["$3"], ["$3"], ["$4"], ["$28"]]} />
          <Callout icon="?"><b>Mean $8, median $3.</b> Which one tells a new waiter what to expect from a table? The median.</Callout>
          <TypeGame id="D-calc" title="Work it out" questions={[
            { q: "Mean of 2, 4, 9?", answers: ["5"], why: "15 / 3" },
            { q: "Median of 7, 1, 3?", answers: ["3"], why: "Sorted: 1, 3, 7" },
            { q: "Median of 10, 20, 30, 100?", answers: ["25"], why: "Halfway between 20 and 30" },
          ]} />
        </>
      ),
    },
    {
      title: "The analysis routine", summary: "Ask, clean, look, answer", pic: "magnifier",
      body: (
        <>
          <Scene items={[["thinking", "Ask", "a clear question"], ["broom", "Clean", "fix bad rows"], ["chart", "Look", "draw it"], ["speech", "Answer", "in plain words"]]} />
          <Steps items={[["Load", "Read the file and look at the first rows."], ["Clean", "Check for blanks, duplicates and impossible values."], ["Summarize", "Compare the mean with the median."], ["Explain", "Answer the question, and say what you changed."]]} />
          <Code label="PYTHON">{`import pandas as pd

sales = pd.read_csv("sales.csv")
print(sales.head())          # first 5 rows
print(sales.isna().sum())    # blanks per column
print(sales["cups"].describe())`}</Code>
          <BlanksGame id="D-blanks" title="Finish the script" label="PYTHON" puzzles={[
            { goal: "Load the file and show the first rows.", template: 'sales = pd.___("sales.csv")\nprint(sales.___())', answers: ["read_csv", "head"], decoys: ["open", "tail", "mean"] },
            { goal: "Keep only days with more than 20 cups.", template: 'busy = sales[sales["cups"] ___ ___]', answers: [">", "20"], decoys: ["<", "=="] },
          ]} />
        </>
      ),
    },
    {
      title: "Lab: a typical day", summary: "Write it, test it", pic: "laptop",
      body: (
        <>
          <p className="lead">Real Python and pandas run in this page, with the file <code>sales.csv</code> ready to open. The first run takes a moment to load.</p>
          <LabGame id="D-lab" title="Typical and unusual days" lang="python"
            goal={<>Finish <code>typical</code>, which returns the median of <code>cups</code>, and <code>busy_days</code>, which returns the names of the days with more than <code>limit</code> cups.</>}
            files={{ "sales.csv": "day,cups\nMon,18\nTue,20\nWed,22\nThu,24\nFri,116\n" }}
            starter={`import pandas as pd

sales = pd.read_csv("sales.csv")

def typical(df):
    return df["cups"].mean()

def busy_days(df, limit):
    return []

print(sales)
print("Typical day:", typical(sales))`}
            solution={`import pandas as pd

sales = pd.read_csv("sales.csv")

def typical(df):
    return df["cups"].median()

def busy_days(df, limit):
    return df[df["cups"] > limit]["day"].tolist()

print(sales)
print("Typical day:", typical(sales))`}
            tests={[
              { name: "The median of the week", call: "typical(sales)", expect: "22" },
              { name: "Days above 22 cups", call: "busy_days(sales, 22)", expect: "['Thu', 'Fri']" },
              { name: "No day is that busy", call: "busy_days(sales, 500)", expect: "[]" },
              { setup: "other = pd.DataFrame({'day': ['Sat', 'Sun'], 'cups': [10, 30]})", call: "typical(other)", expect: "20", hidden: true },
              { setup: "other = pd.DataFrame({'day': ['Sat', 'Sun'], 'cups': [10, 30]})", call: "busy_days(other, 10)", expect: "['Sun']", hidden: true },
            ]} />
          <Callout icon="💡"><b>Filter, then pick a column.</b> <code>{'df[df["cups"] > 22]'}</code> keeps the busy rows. Add <code>{'["day"].tolist()'}</code> to get the names as a list.</Callout>
        </>
      ),
    },
    {
      title: "Practice arena", summary: "Test yourself", pic: "trophy",
      body: (
        <>
          <SortGame id="D-sort" title="Which summary?" buckets={["Mean is fine", "Use the median"]} items={[["Heights of students in a class", 0], ["House prices with one mansion", 1], ["Daily temperature in one month", 0], ["Salaries including the CEO", 1]]} />
          <BlitzGame id="D-blitz" statements={[["One huge value can pull up the mean.", true], ["You must sort before finding the median.", true], ["Every outlier is a mistake.", false, "some are real and important"], ["Mean and median are always different.", false, "they can be equal"]]} />
          <QuizGame id="D-boss" questions={[
            { q: "The mean is much higher than the median. What is likely?", options: ["All values are equal", "There are no values", "A few very large values", "A few very small values"], answer: 2 },
            { q: "First thing to do with an outlier?", options: ["Find out why it is there", "Delete it", "Double it", "Hide it from the chart"], answer: 0 },
            { q: 'What does sales.isna().sum() count?', options: ["Rows", "Outliers", "Duplicates", "Missing values in each column"], answer: 3 },
          ]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "Typical values", items: [["Mean", "Total / count. Moves with outliers."], ["Median", "Middle after sorting. Resists outliers."], ["Outlier", "A value far from the rest"]] },
    { title: "pandas starter", codeLabel: "PYTHON", code: 'df = pd.read_csv("file.csv")\ndf.head()\ndf.isna().sum()\ndf["x"].mean()\ndf["x"].median()\ndf[df["x"] > 20]' },
    { title: "Routine", tips: ["Ask, clean, look, answer", "Always draw it before you trust the average", "Say what you changed in the data"] },
  ],
};
