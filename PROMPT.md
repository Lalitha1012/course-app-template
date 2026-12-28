# Prompts for building a course website

Attach `course-app-template.zip` (this project) to an AI assistant that can edit files and run commands, such as Claude Code.
Attach your PowerPoint slides or other course materials too, then paste prompt 1 with your course details. Use prompts 2 to 5 later.

## Before you start: attach your own materials

The AI builds the course from what you teach, so give it your files together with the template zip:

- **PowerPoint slides** (.pptx), one file per unit if you can. Name them in order, such as `01-variables.pptx`. Save old .ppt files as .pptx first.
- **Anything else you teach from**: syllabus, lab sheets, handouts, notes, sample data. PDF and Word files are fine.
- **Speaker notes** help a lot, because they hold the explanations that aren't on the slide.

If there are too many files for one message, put them in a folder called `materials` inside the project, or attach one unit at a time.

Leave out student names, grades, passwords, and exams or answer keys you still use. The finished site can be read by anyone who has the address.
Use only material you wrote or are allowed to use. For publisher slides, let the AI take the topic list and write new examples.

No slides? List your units in the course details instead.

## 1. Build the course

```text
Build an interactive, game-like course website from the attached template (course-app-template.zip).

COURSE DETAILS
- Course code and name: [e.g. CS 201, Data Structures]
- Students: [e.g. first-year college, no experience]
- Programming language for examples: [e.g. Java 21, or "none"]
- My materials: [e.g. 12 PowerPoint files attached, one per unit, and the syllabus; or "none"]
- Units, in order: [list them, or "take them from my materials"]
- Colors: [e.g. navy and white, or "keep the template colors"]
- Real-life examples to use: [e.g. music playlists, food orders]
- Hosting: [e.g. college web server at https://www.college.edu/java101/, or "not decided"]

MY MATERIALS
- Build the units from the files I attached. Read every slide, including speaker notes, tables and pictures. If you can't read a file or a picture, tell me which one.
- Keep my order, my terms and my level. Turn the content into pictures, walkthroughs, labs and games. Don't paste slides or long slide text into the site.
- For each unit, make a list of every topic in my files and where it appears in the unit. Show me the list and anything you left out.
- If something in my files looks wrong or out of date, tell me and wait for my answer. Don't change it silently.
- If my files mention students, grades, passwords or exam answers, keep that out of the site and tell me.
- If some slides come from a publisher, use only the topics and write new examples.
- Keep my original files out of the website and out of the finished zip.
- If I said I have materials but none are attached, stop and ask me for them.

BEFORE YOU WRITE
1. Unzip the template. Read CLAUDE.md, content/types.ts and the sample units closest to my subject. If the template is not attached, stop and ask me for it.
2. Update content/course.config.ts: code, title, headline, colors, phases, level names that fit the subject, and a new storageKey.
3. Show me a plan as a table: unit, the small real situation its walkthrough uses, main visual, lab type, games, and the slides it covers. Then build Unit A only and stop so I can review it. After I approve, build the rest the same way and remove the sample units.

EVERY UNIT MUST HAVE
- "Watch it happen": a 4 to 7 step animated walkthrough of one small real situation. The picture on the left changes at every step and a short explanation sits on the right. For code, light up the running line and show the variables and output changing.
- 2 to 5 short lesson steps. Pictures first, at most about 80 words of text per step. It must not feel like reading slides.
- At least 5 games using a mix of types, ending in a boss quiz. Include one that uses the mistake students most often make.
- At least one interactive lab that fits the subject (see "Labs" in CLAUDE.md). LabGame: students write code, a config file or rules, and test cases check it, with a clear goal, a starting version, 3 to 5 visible tests, 1 or 2 hidden tests for edge cases, and a solution. TerminalGame: students type commands in a practice terminal.
- A one-page printable cheat sheet.

QUALITY RULES
- Run or trace every piece of code, command and calculation before you use it. If you can't run a command, check its output in the official documentation and tell me. A wrong answer key is the worst bug.
- Plain, friendly English with short sentences. Explain each new term the first time it appears.
- Vary the position of the correct answer, and explain why it is correct.
- Use original examples. Don't copy a textbook or website.
- No student names, logins or tracking. Progress stays in the browser.
- Reuse the template's components. Build a new visual only if none of them can show the idea, and make it work on a phone, by keyboard and with motion turned off.

FINISH
- Run npm run check and npm run build, and fix every error. The build also runs every lab's solution against its tests.
- Look at each new page on a wide screen and at phone width. In each lab, try a wrong answer and the right one.
- If I gave a college web address, also make the upload zip with npm run build:college (see HOSTING.md).
- Give me the finished project as a zip or push it to my GitHub repository. List what you built, what you checked and what you could not check.
```

## Ready-made course details

Replace the COURSE DETAILS part of prompt 1 with one of these, then edit the unit list to match your syllabus.
If you attached slides, add the line `- My materials: [what you attached]` and change the unit list to "take them from my materials".

### Data Structures

```text
COURSE DETAILS
- Course code and name: CS 201, Data Structures
- Students: college students who have finished one programming course
- Programming language for examples: Java 21
- Units, in order: Big-O and arrays; Linked lists; Stacks; Queues; Recursion; Hash tables; Binary search trees; Heaps and priority queues; Sorting; Graphs, BFS and DFS
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: browser history, print queue, contacts app, maps

SUBJECT RULES
- Draw every structure with DataShape and show it before and after each operation. Mark new, removed and visited items.
- DataShape does not draw hash tables or graphs. Build one new visual for each, in the same style.
- State the Big-O cost of every operation and show why with a count of steps.
- Include a "trace it" typing game in every unit.
- In every unit's lab, students write the structure or algorithm themselves in Java, and tests call its methods. Include tests for empty, one item and many items.
```

### Java

```text
COURSE DETAILS
- Course code and name: CS 101, Programming in Java
- Students: complete beginners
- Programming language for examples: Java 21
- Units, in order: First program and output; Variables and types; Input with Scanner; if and else; while loops; for loops; Methods; Arrays; Strings; Classes and objects; Inheritance and interfaces; Exceptions
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: food orders, bank account, game scores

SUBJECT RULES
- Every walkthrough uses the program box with the running line lit up, a MEMORY table and a CONSOLE.
- For objects, show references: a variables table with arrows (links) to an objects table.
- Show real compiler and runtime error messages and have students find the bad line.
- Every unit has a lab with lang="java". Early units check what the program prints, the Scanner unit gives the tests typed input, and from Methods on the tests call the student's methods.
- Labs run real Java in the browser, with a few limits listed in CLAUDE.md. Read them before writing the Exceptions unit.
```

### JavaScript

```text
COURSE DETAILS
- Course code and name: WEB 120, JavaScript
- Students: know basic HTML and CSS
- Programming language for examples: modern JavaScript (let/const, arrow functions)
- Units, in order: Variables and types; Conditions; Loops; Functions; Arrays; Objects; Finding and changing page elements; Events; Forms; Array methods: map, filter, reduce; Fetch and async/await; Saving with localStorage
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: like button, shopping cart, to-do list, weather card

SUBJECT RULES
- Every walkthrough shows the code, the variables and a mini web page that changes.
- Every unit has a lab with lang="javascript". Tests call the student's functions or check what console.log prints.
- Labs have no web page or network. Teach page elements, events and fetch with walkthroughs and FlowMap, and make the lab about the function behind them, such as the one that builds the button's text.
- Include the classic traps: == and ===, undefined, save and save().
```

### Data Analysis

```text
COURSE DETAILS
- Course code and name: DATA 110, Data Analysis with Python
- Students: beginners, basic math only
- Programming language for examples: Python 3 with pandas
- Units, in order: Asking good questions; Rows, columns and data types; Loading and looking at data; Cleaning missing and duplicate values; Filtering and sorting; Mean, median and spread; Grouping and totals; Choosing the right chart; Joining two tables; Correlation is not causation; Telling the story
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: coffee cart sales, bike rentals, class survey

SUBJECT RULES
- Use small invented datasets of 5 to 8 rows, so students can check the numbers by hand. Say they are invented.
- Every walkthrough shows the table, the chart (MiniChart) and the summary changing together.
- Build a scatter plot component for the correlation unit, in the same style as MiniChart.
- Every unit has a lab with lang="python". Put the data in files as a small CSV, and write tests that call the student's functions.
- pandas and numpy work in the labs. Drawing libraries such as matplotlib don't, so teach charts with MiniChart and let the lab prepare the numbers.
- Run every pandas example before using its output.
```

### Networking

```text
COURSE DETAILS
- Course code and name: NET 101, Computer Networking
- Students: beginners who use a computer every day
- Programming language for examples: none
- Units, in order: What a network is; The layers (OSI and TCP/IP); Ethernet, switches and MAC addresses; IP addresses; Subnets; Routing; TCP, UDP and ports; DNS; DHCP and NAT; Wi-Fi; Finding faults
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: home Wi-Fi, a small office, a campus, a video call

SUBJECT RULES
- Draw every path with FlowMap and move one packet through it. Show which addresses change at each hop and which stay.
- Lab types: YAML worksheets for address and subnet plans, checked with the ip helpers; a practice terminal for ip, ping, nslookup and traceroute; Python for units with calculations.
- Check every subnet answer with a tool, not by eye.
- Use only private and documentation addresses (10.x, 192.168.x, 192.0.2.x, 198.51.100.x, 203.0.113.x).
- The practice terminal shows Linux commands. Name the Windows version where it differs (ipconfig, tracert).
```

### Kubernetes and DevOps

```text
COURSE DETAILS
- Course code and name: OPS 210, DevOps and Kubernetes
- Students: know basic Linux commands and one programming language
- Programming language for examples: YAML and shell commands
- Units, in order: What DevOps is; Git and branches; Containers and images; Dockerfiles; CI/CD pipelines; Pods and Deployments; Services and networking; ConfigMaps and Secrets; Storage; Updates and rollbacks; Logs and monitoring; Infrastructure as code
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: an online shop on a sale day, a food delivery app, a college website

SUBJECT RULES
- Every walkthrough shows the file on one side and what it creates on the other: pods, containers or pipeline steps that appear, fail and recover.
- Lab types: YAML labs where students fix or finish a real file; text labs for Dockerfiles; a practice terminal for git, docker and kubectl.
- YAML labs check the values in the file. They don't run a cluster. Say so once, and point to the course's real cluster or a free local one such as minikube.
- Use current API versions and check them in the official documentation. Use fixed image versions, not latest.
- Never put a real password, token or server name in an example.
```

### Cybersecurity

```text
COURSE DETAILS
- Course code and name: SEC 101, Cybersecurity Basics
- Students: beginners with basic networking
- Programming language for examples: a little Python for reading logs
- Units, in order: Confidentiality, integrity and availability; Threats and risk; Passwords and multi-factor login; Phishing; Encryption and hashing; Network security and firewalls; Safe web applications; Updates and malware; Reading logs; Responding to an incident; Law, ethics and permission
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: a college email account, an online shop, a small clinic

SUBJECT RULES
- Teach from the defender's side: recognize it, stop it, recover from it. Explain attacks only as far as the defense needs. No working attack code, no malware, no real targets.
- Lab types: Python labs that read a small invented log; text labs for firewall rules; YAML labs for finding unsafe settings; sort and order games for phishing and incident steps.
- Use invented companies, documentation addresses (192.0.2.x, 198.51.100.x, 203.0.113.x) and names ending in .example.
- Say in the first unit that testing a system needs the owner's permission.
```

### Any other subject

The template isn't tied to programming. Fill in this block, and choose the lab type from the table.

```text
COURSE DETAILS
- Course code and name: [e.g. NET 110, Cloud Basics]
- Students: [who they are and what they already know]
- Programming language for examples: [a language, or "none"]
- Units, in order: [list them, or "take them from the attached slides"]
- Colors: keep the template colors
- Hosting: not decided
- Real-life examples to use: [2 to 4 situations your students know]

SUBJECT RULES
- What students must be able to DO after each unit: [e.g. read a log, plan a network, fix a config file]
- The picture that explains the subject best: [e.g. a network map, a table that changes, a file next to what it creates]
- Lab types that fit: [from the table: Java, JavaScript, Python, YAML, text rules, practice terminal, scenario games]
- Mistakes students often make: [list 3 to 5]
- Limits: [e.g. defensive topics only, nothing that needs an account or a paid tool]
```

| Students practice | Lab type | Example subjects |
|---|---|---|
| Writing code | Code lab: Java, JavaScript or Python | Programming, data structures, data analysis |
| Working through data or logs | Python lab with a small file | Security logs, business data, science data |
| Writing a config file or filling in a plan | YAML lab | Kubernetes, Docker Compose, CI pipelines, Ansible, subnet plans |
| Writing rules, line by line | Text lab | Firewall rules, Dockerfiles, `.env` files |
| Typing commands | Practice terminal | Linux, Git, kubectl, Docker, network tools |
| Making decisions | Quiz, sort and order games with short scenarios | Incident response, project management, any theory |

The practice terminal shows prepared output, and the YAML and text labs check what students wrote. They don't connect to a real server, cluster or network, so keep your real lab environment for that.

## 2. Add one unit

```text
Add one unit to this course website: Unit [letter], [title].
Topics to cover: [list, or "everything in the attached slides, including the notes"]
Mistake students usually make: [describe it]

If I attached slides, list every topic in them and where it appears in the unit, and tell me what you left out. Follow CLAUDE.md. Copy the structure of the best existing unit, add the new unit to content/course.tsx, and don't change other units. Trace or run every example. Include a lab with test cases. Then run npm run check and npm run build, look at the pages at desktop and phone width, try the lab with a wrong and a right answer, and tell me what you checked.
```

## 3. Improve a unit

```text
Unit [letter] feels too much like reading slides. Improve it:
- Turn each paragraph longer than three sentences into a picture, an animated walkthrough step or a game.
- Compare it with the attached slides and add every topic that is missing.
- Check every answer key again by running or tracing the code.
Show me before and after screenshots at desktop and phone width.
```

## 4. Get it ready for the college server

```text
Prepare this course website for my college's web server.
Final address from IT: [e.g. https://www.college.edu/java101/]

Follow HOSTING.md. If the address above is missing, ask me for it and don't guess. Run npm run check, then npm run build:college with the folder part of the address (no folder if the site has its own address). Run npm run preview:college and check the course map, one lesson, one game, one lab and one cheat sheet. Give me the zip from the college-upload folder and a short email to IT that says what it is and the address it was built for.
```

## 5. Add labs to a finished site

```text
Add interactive labs with test cases to this course website, one for each unit that has none.
Lab types: [Java, JavaScript, Python, YAML, text rules or practice terminal]

Follow CLAUDE.md and copy the way the sample units use LabGame and TerminalGame. If my site was made from an older copy of the template and doesn't have them, tell me so I can attach the new template. For each lab, write a goal, a starting version, a solution, 3 to 5 visible tests and 1 or 2 hidden tests for edge cases. Test what the unit teaches, not trivia. Then run npm run build, which checks every solution against its tests. Open each lab and try a wrong answer and the right one. In code labs, also try an endless loop.
```
