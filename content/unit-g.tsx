import type { Unit } from "./types";
import { LabGame } from "@/components/lab/LabGame";
import { Callout, Compare, Def } from "@/components/Blocks";
import { PicCards } from "@/components/Pics";
import { BlitzGame, OrderGame, QuizGame, SortGame } from "@/components/game/Games";

type L = [string, string, string, string];
const LOG: L[] = [["09:14:02", "maya", "10.0.5.12", "ok"], ["09:20:01", "admin", "203.0.113.9", "failed"], ["09:20:02", "admin", "203.0.113.9", "failed"], ["09:20:03", "admin", "203.0.113.9", "failed"], ["09:20:04", "admin", "203.0.113.9", "failed"]];
type M = "new" | "err" | "pick" | "fade" | undefined;
const log = (n: number, marks: M[] = [], more: L[] = []) => [{ id: "log", name: "login log", cols: ["time", "user", "from", "result"], rows: [...LOG.slice(0, n), ...more], marks }];

// A tiny firewall for the lab. It reads the student's rules from the top, like ufw: the first rule that fits decides.
const FIREWALL = String.raw`
const rules = lines.map((l) => l.replace(/^(sudo )?(ufw )?/, "").replace(/\s+/g, " "));
const known = /^(allow|deny) (?:(\d+)(?:\/tcp)?|from (\S+) to any port (\d+)(?: proto tcp)?)$/;
for (const r of rules) if (!known.test(r) && !/^default (allow|deny) (incoming|outgoing)$/.test(r)) throw new Error("This rule can't be read: " + r);
function firewall(from, port) {
  for (const r of rules) {
    const m = known.exec(r);
    if (m && Number(m[2] ?? m[4]) === port && (!m[3] || m[3] === "any" || ip.contains(m[3], from))) return m[1] === "allow" ? "let in" : "blocked";
  }
  return rules.includes("default allow incoming") ? "let in" : "blocked";
}`;

/** SAMPLE UNIT: cybersecurity, from the defender's side. Shows a log, a Python lab and a firewall lab with its own helpers. */
export const unitG: Unit = {
  letter: "G",
  slug: "password-guessing",
  title: "Stopping Password Guessing",
  phase: "Cybersecurity",
  icon: "🛡️",
  pic: "shield",
  blurb: "Spot the attack in the log, then shut the door.",
  walk: {
    title: "A strange morning in the login log",
    labels: { tables: "LOG", result: "FAILED LOGINS", app: "LOGIN PAGE" },
    steps: [
      { title: "A normal login", tag: "NORMAL", tagTone: "green", tables: log(1, ["new"]), result: { cols: ["from", "failed"], rows: [] }, body: <p>Every login attempt leaves a line in the log. Maya signs in from the office. Nothing odd here.</p> },
      { title: "Four failures in four seconds", tag: "SIGNAL", tagTone: "red", tables: log(5, [undefined, "err", "err", "err", "err"]), result: { cols: ["from", "failed"], rows: [["203.0.113.9", 4]], marks: ["err"] }, chip: "too fast for a person", body: <p>One address tries <b>admin</b> again and again. People don&apos;t type a password every second. A program is guessing. This is a <b>brute-force attack</b>.</p> },
      { title: "Slow it down", tag: "DEFENSE 1", tagTone: "teal", tables: log(5, [undefined, "fade", "fade", "fade", "fade"], [["09:20:05", "admin", "203.0.113.9", "blocked"]]), result: { cols: ["from", "failed"], rows: [["203.0.113.9", 5]], marks: ["err"] }, app: { url: "shop.example/login", title: "Sign in", alert: "Too many tries. Wait 15 minutes." }, body: <p><b>Rate limiting</b>: after five tries, the address has to wait. A guesser that needs millions of tries gets only a few each hour.</p> },
      { title: "Make the password not enough", tag: "DEFENSE 2", tagTone: "violet", tables: log(1, ["pick"], [["11:02:40", "admin", "198.51.100.4", "code needed"]]), result: null, app: { url: "shop.example/login", title: "Enter your code", sub: "Open the app on your phone", alert: "Password correct. One more step." }, body: <p>Suppose a password leaks. <b>Multi-factor login</b> also asks for something you <b>have</b>, such as your phone. The attacker doesn&apos;t have it.</p> },
    ],
  },
  steps: [
    {
      title: "Layers of defense", summary: "No single lock", pic: "lock",
      body: (
        <>
          <Def term="Defense in depth">means using several protections, so that one failure doesn&apos;t open everything.</Def>
          <PicCards items={[["key", "Long, unique passwords", "A password manager remembers them, so none is used twice."], ["phone", "A second factor", "A code or key that a guesser doesn't have."], ["stopwatch", "Rate limits", "A few tries, then a wait."], ["eye", "Watch the logs", "Many failures from one address is a warning."]]} />
          <SortGame id="G-sort" title="Real message or phishing?" buckets={["Looks normal", "Warning sign"]} items={[["\"Your account closes in 1 hour. Click now!\"", 1], ["A login page at your college's usual address, opened from your bookmark", 0], ["A link to paypa1-login.example", 1], ["A call that asks you to read out your login code", 1], ["A code you asked for a moment ago, typed into the site you opened yourself", 0]]} />
        </>
      ),
    },
    {
      title: "Lab: find the guesser", summary: "Read a log with Python", pic: "detective",
      body: (
        <>
          <p className="lead">Real Python runs in this page, with the file <code>login.log</code> ready to open.</p>
          <LabGame id="G-lab1" title="Who keeps failing?" lang="python"
            goal={<>Finish <code>suspicious(lines, limit)</code>. It returns a sorted list of the addresses with at least <code>limit</code> failed logins.</>}
            files={{ "login.log": "09:14:02 maya 10.0.5.12 ok\n09:20:01 admin 203.0.113.9 failed\n09:20:02 admin 203.0.113.9 failed\n09:20:03 root 203.0.113.9 failed\n09:31:15 omar 10.0.5.33 failed\n09:31:29 omar 10.0.5.33 ok\n09:40:00 admin 198.51.100.4 failed\n09:40:01 admin 198.51.100.4 failed\n" }}
            starter={`def suspicious(lines, limit):
    failed = {}
    for line in lines:
        time, user, address, result = line.split()
        # count the failed logins of each address
    return []

log = open("login.log").read().splitlines()
print(suspicious(log, 3))`}
            solution={`def suspicious(lines, limit):
    failed = {}
    for line in lines:
        time, user, address, result = line.split()
        if result == "failed":
            failed[address] = failed.get(address, 0) + 1
    return sorted(a for a, n in failed.items() if n >= limit)

log = open("login.log").read().splitlines()
print(suspicious(log, 3))`}
            tests={[
              { name: "Three or more failures", call: "suspicious(log, 3)", expect: "['203.0.113.9']" },
              { name: "Two or more, sorted", call: "suspicious(log, 2)", expect: "['198.51.100.4', '203.0.113.9']" },
              { name: "Nobody failed ten times", call: "suspicious(log, 10)", expect: "[]" },
              { call: "suspicious(['1 a 10.0.0.1 ok', '2 a 10.0.0.1 ok', '3 b 10.0.0.2 failed'], 1)", expect: "['10.0.0.2']", hidden: true },
              { call: "suspicious([], 1)", expect: "[]", hidden: true },
            ]} />
          <Callout icon="💡"><b>One typo is not an attack.</b> Omar failed once and then got in. The limit keeps normal people off the list.</Callout>
        </>
      ),
    },
    {
      title: "Lab: write the firewall", summary: "Allow only what is needed", pic: "bricks",
      body: (
        <>
          <Compare head={["Port", "Used for", "Who needs it"]} rows={[["443", "The website (HTTPS)", "Everyone"], ["22", "Managing the server (SSH)", "Admins on 10.0.5.0/24"], ["3306", "The database (MySQL)", "Nobody outside"]]} />
          <LabGame id="G-lab2" title="Close every door but two" lang="text" label="Firewall rules" helpers={FIREWALL}
            goal={<>The rules below let everyone in. Block incoming traffic by default, keep the website open to everyone, and allow port 22 only from <code>10.0.5.0/24</code>.</>}
            starter={`# ufw rules, read from top to bottom
default allow incoming
allow 443/tcp
allow 22/tcp`}
            solution={`# ufw rules, read from top to bottom
default deny incoming
allow 443/tcp
allow from 10.0.5.0/24 to any port 22 proto tcp`}
            tests={[
              { name: "A visitor (198.51.100.20) opens the website, port 443", call: 'firewall("198.51.100.20", 443)', expect: "let in" },
              { name: "An admin (10.0.5.12) uses SSH, port 22", call: 'firewall("10.0.5.12", 22)', expect: "let in" },
              { name: "The guesser (203.0.113.9) tries SSH, port 22", call: 'firewall("203.0.113.9", 22)', expect: "blocked" },
              { name: "The guesser tries the database, port 3306", call: 'firewall("203.0.113.9", 3306)', expect: "blocked" },
              { call: 'firewall("10.0.6.12", 22)', expect: "blocked", hidden: true },
              { call: 'firewall("10.0.5.12", 3306)', expect: "blocked", hidden: true },
            ]} />
          <Callout icon="💡"><b>The long form names a network:</b> <code>allow from 192.168.1.0/24 to any port 80 proto tcp</code>. The lab understands simple ufw rules like these, not every option.</Callout>
        </>
      ),
    },
    {
      title: "Practice arena", summary: "Test yourself", pic: "trophy",
      body: (
        <>
          <OrderGame id="G-order" title="You spot an attack" prompt="Someone got into an account. Tap the steps in a good order." steps={["Lock the account and end its sessions", "Save the logs", "Find out how they got in", "Fix the weakness", "Write down what you learned"]} />
          <BlitzGame id="G-blitz" statements={[["Using one strong password everywhere is safe.", false, "one leak opens every account"], ["Many failed logins from one address can be a warning sign.", true], ["A firewall should allow everything and block only known attackers.", false, "block by default, then allow what is needed"], ["You need permission before you test someone else's system.", true]]} />
          <QuizGame id="G-boss" questions={[
            { q: "Which protection still helps when the attacker knows the password?", options: ["A longer password", "Multi-factor login", "A password hint", "Changing the login page color"], answer: 1 },
            { q: "One failed try on each of 500 accounts, all from one address. What is it?", options: ["Normal use", "A slow internet connection", "A full disk", "Password spraying"], answer: 3, why: "Trying one common password on many accounts avoids the limit for each account. Count failures by address too." },
            { q: "What should a firewall do with traffic that no rule mentions?", options: ["Block it", "Let it in", "Ask the visitor", "Slow it down"], answer: 0, why: "This is called deny by default." },
          ]} />
        </>
      ),
    },
  ],
  cheatsheet: [
    { title: "Words", items: [["Brute force", "Trying many passwords on one account"], ["Password spraying", "Trying one password on many accounts"], ["Phishing", "A fake message that wants your password or code"], ["MFA", "Password plus something you have"]] },
    { title: "Firewall", codeLabel: "UFW RULES", code: "default deny incoming\nallow 443/tcp\nallow from 10.0.5.0/24 to any port 22 proto tcp" },
    { title: "Remember", tips: ["Block by default, allow what is needed", "Several layers, not one lock", "Never give a login code to anyone who calls you", "Test only systems you have permission to test"] },
  ],
};
