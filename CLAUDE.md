# Interactive course template: rules for AI assistants

A static Next.js site that teaches a course through animated walkthroughs, mini-games and cheat sheets.
No database, no login, no server code. Read `content/unit-*.tsx` for working examples before writing.

## Where things go
- `content/course.config.ts`: course name, colors, levels, phases. Change this first. `storageKey` must be unique per course.
- `content/ui.ts`: all interface text. Translate it if the site is not in English.
- `content/unit-*.tsx`: one file per unit. Copy `content/_unit-template.tsx`.
- `content/course.tsx`: the ordered list of units.
- `content/generated.ts`: written by a script. Never edit it.
- Leave `app/` and `components/` alone unless the subject needs a visual that does not exist yet.

## What every unit has
1. `walk`: 4 to 7 steps built on one small real situation. Each step changes one thing, and the picture shows the change.
2. 2 to 5 lesson steps. Each has at least one visual, at most about 80 words of running text, and usually a game.
3. A lab step before the last one: at least one `LabGame`, where test cases check what students write, or a `TerminalGame` if the unit is about commands.
4. A last step called "Practice arena" with 3 to 5 games that ends in a `QuizGame`.
5. A `cheatsheet` with 3 to 5 sections that fits on one printed page.

## Building blocks
| Need | Use |
|---|---|
| Code running line by line | walk step: `program` (`hot` = running lines, first line is 1) + `tables` as memory + `result` as console |
| A web page or app that changes | walk step: `app` |
| Array, stack, queue, linked list, binary tree | `DataShape` (alone, or as `stage` in a walk step) |
| Bar or line chart, values 0 and up | `MiniChart` (alone, or as `stage`) |
| Something that travels (requests, pipelines, compilers) | `FlowMap` |
| Students write code, a config file or rules, and tests check it | `LabGame` in `components/lab/LabGame.tsx` (`java`, `javascript`, `python`, `yaml`, `text`). See "Labs" below |
| Students type commands | `TerminalGame` in `components/game/TerminalGame.tsx`. See "Practice terminal" below |
| Pictures and text blocks | `Pic`, `PicCards`, `Scene`, `Timeline`, `Spotlight`, `VersusCards` in `components/Pics.tsx`; `Cards`, `Callout`, `Def`, `Steps`, `Acronym`, `Compare` in `components/Blocks.tsx` |
| Tables, code | `DataTable`, `Code` in `components/DataTable.tsx` |
| Photos | `Photo`, file in `public/photos/<src>.webp`, always with a credit |
| Games | `QuizGame`, `MatchGame`, `SortGame`, `BlitzGame`, `OrderGame`, `BlanksGame`, `TypeGame` (`exact` for code) |

A walk step can mix `program`, `tables`, `stage`, `result` and `app`. `labels` renames the boxes.
Row marks: `pick`, `fade`, `new`, `chg`, `del`, `err`.

## The instructor's materials
When slides or other files are attached, they decide what the course teaches.
- Read every slide with its speaker notes, tables and pictures. Say which files or pictures you couldn't read.
- List every topic and where it goes in the unit before you write. Report what you left out.
- Keep the instructor's order, terms and level. Turn slides into pictures, walkthroughs, labs and games, and don't paste slide text.
- Ask about anything that looks wrong or out of date.
- Keep student data, passwords and exam answers out of the site. From publisher slides take only the topics.
- Put the files in `materials/` (ignored by git) and never in `public/`, which is published. Leave them out of any zip you hand over.

## Choosing a lab
| Students practice | Use | Sample |
|---|---|---|
| Writing code | `LabGame` with `java`, `javascript` or `python` | units A to D |
| Reading data or logs | `LabGame` with `python` and `files` | units D, G |
| Config files, or a plan to fill in | `LabGame` with `yaml` | units E, F |
| Rules or files written line by line | `LabGame` with `text` and `helpers` | unit G |
| Commands | `TerminalGame` | units E, F |
| Decisions | `QuizGame`, `SortGame`, `OrderGame` with short scenarios | unit G |

## Labs
Student code runs on the student's own device. Nothing is sent to a server.

```tsx
<LabGame id="B-lab" title="Add up the even numbers" lang="java"
  goal={<>Finish <code>sumEven(n)</code>. For 6, that is 2 + 4 + 6 = 12.</>}
  starter={`...`} solution={`...`}
  tests={[
    { name: "The example", call: "sumEven(6)", expect: "12" },                      // value of an expression
    { setup: "IntStack s = new IntStack(); s.push(4);", call: "s.pop()", expect: "4" }, // statements first
    { input: "3\n4", expect: "7" },                                                  // whole program: typed input, printed output
    { call: "sumEven(0)", expect: "0", hidden: true },                              // shows only pass or fail
  ]} />
```

- Put `<LabGame>` straight into a step's `body`, not inside another component, or the build check can't find it.
- With `call`, the value is compared. Write `expect` as the language prints it: `12`, `[1, 2]`, `true`, `['Thu', 'Fri']`. Text needs no quotes. Without `call`, everything printed is compared.
- Every test starts fresh, so earlier tests can't affect it.
- The starting code must run without errors and must not pass every test. Keep names and parameters in the starter: the tests use them.
- When tests give `input`, ask students not to print prompts such as "Enter a number:" in Java. Python's `input("...")` prompt is ignored. JavaScript reads typed input with `prompt()`.
- Include edge cases: empty, zero, one item, negative, not found.
- In the starter and solution, write a backtick as \` and ${ as \${.

**Java:** Java 25 syntax. In a class called `Main` or `Solution`, tests can call static methods directly (`sumEven(6)`). For other classes write `ClassName.method()` or make an object in `setup`.
Works: classes, generics, records, collections, streams, `Scanner`, `String.format`, exceptions you throw yourself.
Different from Java on a computer: a wrong array index, a null value and endless recursion stop the program with the usual exception name, but `catch` can't catch them. A wrong cast gives null instead of a ClassCastException. To teach `try`/`catch`, use `Integer.parseInt("x")`, division by zero, `ArrayList.get`, or your own exceptions. No files, network or windows. `new Random(42)` gives other numbers than on a computer.
**JavaScript:** no `document`, no network. Test functions and `console.log` output.
**Python:** Python 3.12 with the standard library, pandas 3.0 and numpy 1.26. No matplotlib. Give data files with `files={{ "sales.csv": "day,cups\nMon,18" }}`.
A DataFrame is compared as a list of rows, a Series as a list, or as a dictionary if it has its own index.

Time limits per test: JavaScript 2 seconds, Java 4, Python 5.
**YAML and text:** students press "Check my work" and the tests look at what they wrote. Nothing is executed, so no cluster or server is involved. Say that in the lesson if students could think otherwise.
`call` is a JavaScript expression and `expect` is its value. Every visible test needs a plain `name`, because students see the name and not the expression.
In `call` and `helpers` you can use:
- `doc` (the YAML as an object), `docs` (all parts split by `---`), `kind("Service")` (the part of that kind)
- `get("spec.template.spec.containers.0.image")`, or `get("ports.0", part)` to start from a part. A missing value is undefined, shown as "nothing".
- `text`, `lines` (without empty lines and # comments), `has("allow 443/tcp")` (is there exactly this line?), `has(/pattern/)`
- `ip.contains(network, address)`, `ip.network(a)`, `ip.broadcast(a)`, `ip.hosts(a)`, `ip.mask(a)` for IPv4, such as `ip.hosts("10.0.0.0/26")`
- `helpers`: a string of JavaScript that runs before each test, for your own functions. Throw an Error with a clear sentence for a line that can't be read.

`"80"` and `80` are different values, and the student sees the quotes. Accept every right way to write an answer, and test at least two of them.
`label` renames the badge, such as "Firewall rules".

Another language needs its own runner in `public/labs` and `components/lab/engine.mjs`. Don't promise one without building and testing it.

## Practice terminal
```tsx
<TerminalGame id="F-term" title="Why is the shop down?" prompt="you@laptop:~$" intro="Find out why."
  tasks={[{ goal: "List the pods.", accept: ["kubectl get pods", "kubectl get po"], output: "NAME ...", hint: "get shows a list.", why: "What the output tells you." }]}
  extras={{ "kubectl get nodes": "NAME ..." }} />
```
- It is a simulation: `accept` lists the right commands and `output` is what you prepared. Copy output from a real run or the official documentation.
- List every common way to write the command in `accept`. Extra spaces don't matter.
- `extras` are commands that show something but don't finish the task, so curious students aren't punished.
- Build the tasks as one story, such as finding a fault.

## Rules
- Every game starts with a unique literal `id`, like `<QuizGame id="C-boss" ...>`. The star totals depend on it.
- Work out every code output, command, trace and calculation by hand (or run it) before writing it down. Wrong answers in a game are the worst bug. The build runs lab solutions, but it can't check quizzes.
- Vary the position of the right answer in quizzes. Write a `why` for anything students may get wrong.
- Picture names must exist in `public/pics` (the type `PicName` lists them).
- Unit files are server components: don't import plain values from files that start with `"use client"`, and don't pass functions to components.
- In JSX text write `&lt;`, `&gt;`, `&apos;` or put code in `{`...`}`.
- Do not add names, sign-in or tracking of students. Progress stays in the browser on purpose.
- Use original examples, or the instructor's own material. Don't copy textbooks or websites.
- Security topics are taught from the defender's side: recognize, stop, recover. No working attack code and no real targets. Use documentation addresses (192.0.2.x, 198.51.100.x, 203.0.113.x) and `.example` names.
- Must keep working on phones, by keyboard, and with "Reduce motion" on.

## College hosting
`npm run build:college -- /folder` makes a zip for a college web server (leave out the folder if the site has its own address).
The folder must match the final address exactly, so ask for it and don't guess. Details: `HOSTING.md`.
For pictures outside `Pic` and `Photo`, start the path with `process.env.NEXT_PUBLIC_BASE_PATH || ""`, or they break in a folder.

## Before you say it is done
Run `npm run check`, then `npm run build`. Fix every error. The build ends by running every lab's solution against its tests (needs Node 22 or newer).
Open the new unit on a wide screen and at phone width. In each lab, try a wrong answer and the right one.
