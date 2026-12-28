# Interactive course template

A game-based course website: animated walkthroughs, interactive labs with test cases, mini-games, XP and stars, printable cheat sheets, read-aloud,
and accessibility settings. It works on phones, tablets and computers, and needs no database or login.

It works for any subject. Seven sample units show how: data structures, Java, JavaScript, data analysis,
networking, Kubernetes and cybersecurity. Replace them with your own.

## Get the template

Press the green **Code** button at the top of this page, then **Download ZIP**. No GitHub account is needed.
Then follow `PROMPT.md`. Where it says `course-app-template.zip`, attach the zip you just downloaded (its name may end in `-main`).

## Make it yours

**With an AI assistant:** open `PROMPT.md`, fill in the course details, and paste it together with this project
and your own PowerPoint slides or other course materials. The AI builds the units from them.
Claude Code reads `CLAUDE.md` by itself; other assistants should be told to read it.

**By hand:**
1. Edit `content/course.config.ts` (name, colors, levels, phases, and a new `storageKey`).
2. Copy `content/_unit-template.tsx` to `content/unit-h.tsx` and fill in the brackets.
3. Add it to the list in `content/course.tsx`.
4. Delete the sample units you don't want, from both places.

## Run it

Needs [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # finds content mistakes
npm run build    # the same build your host runs
```

`npm run check` and `npm run build` stop with a plain message for repeated game ids, a unit missing from the course list,
a picture that doesn't exist and similar slips. The build also catches quiz answers that point at no option,
and it runs every lab: the solution must pass all its tests, and the starting code must not.

## Put it online

**On a college web server (IIS, Apache, nginx) or the college's GitHub:** follow `HOSTING.md`.
`npm run build:college -- /java101` makes the zip to send to IT, with install steps inside.

**On Vercel:** push the project to a GitHub repository, open https://vercel.com/new, import it, keep the defaults, press **Deploy**.
The free plan is for personal, non-commercial use, so check with your college before using it for an official course.

## Good to know

- Progress is saved only in the student's browser. Students can carry it to another device with a code. You can't see it.
- Code labs run real Java, JavaScript and Python (with pandas) on the student's own device. Nothing is sent to a server and there is nothing to pay for.
- YAML, text and firewall labs check what students write, and the practice terminal shows prepared output. They don't connect to a real cluster, server or network.
- The first Java lab downloads about 8 MB and the first Python lab 14 MB, or 21 MB with pandas. After that the browser normally keeps the files.
- Labs need a current browser: Chrome or Edge 119, Firefox 120, Safari 18.2, or newer. Large Python labs can be slow on old phones.
- Labs are for practice, not for grades: solutions and hidden tests are inside the page files, and you can't see students' results.
- The lab software in `public/labs` is free and open source. Keep `public/labs/LICENSES.txt` with it.
- Read-aloud and voice commands use the browser's own speech tools. Voice commands need Chrome, Edge or Safari.
- Pictures in `public/pics` are Microsoft Fluent Emoji (MIT License, see `public/pics/LICENSE.txt`).
- The template is free to use and change under the MIT License (see `LICENSE`). The lab software and pictures keep their own licenses, listed above.
