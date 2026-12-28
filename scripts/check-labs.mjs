// Runs after every build. Checks each lab the way a student would:
// the solution must pass every test, and the starting code must not.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import { createEngine } from "../components/lab/engine.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const list = process.env.STATIC_SITE === "1" ? join(root, "out/labs.json") : join(root, ".next/server/app/labs.json.body");
const labs = existsSync(list) ? JSON.parse(readFileSync(list, "utf8")) : [];
if (Number(process.versions.node.split(".")[0]) < 22) {
  console.log("Labs not checked: that needs Node 22 or newer.");
  process.exit(0);
}

function spawn(name) {
  const w = new Worker(join(root, "scripts/lab-worker.mjs"), { workerData: { file: join(root, "public/labs", `${name}.js`), module: name.startsWith("java-") }, execArgv: ["--no-warnings"] });
  const like = { postMessage: (m) => w.postMessage(m), terminate: () => w.terminate() };
  w.on("message", (data) => like.onmessage?.({ data }));
  w.on("error", (e) => like.onerror?.(e));
  return like;
}
const say = (r) => (r.timeout || r.flood ? "never ends" : r.error ? r.error + (r.line ? ` (line ${r.line})` : "") : JSON.stringify(r.got));
const errors = [];
const seen = new Set(labs.map((l) => l.id));
for (const f of readdirSync(join(root, "content")).filter((f) => /^unit-.*\.tsx$/.test(f)))
  for (const [, id] of readFileSync(join(root, "content", f), "utf8").matchAll(/<LabGame\s+id="([^"]+)"/g))
    if (!seen.has(id)) errors.push(`${id}: not found by this check. Put <LabGame> straight into a step's body in content/${f}, not inside another component.`);

await Promise.all(["java", "javascript", "python", "yaml", "text"].map(async (lang) => {
  const engine = createEngine(spawn);
  for (const lab of labs.filter((l) => l.lang === lang)) {
    const good = await engine.run({ ...lab, code: lab.solution });
    if (good.broken) errors.push(`${lab.id}: the ${lang} runner did not start: ${good.broken}`);
    else if (good.compile) errors.push(`${lab.id}: ${good.signature ? "a test does not fit the solution" : "the solution does not compile"}: ${good.compile.map((p) => (p.line ? `line ${p.line}: ` : "") + p.message).join("; ")}`);
    else if (good.noMain) errors.push(`${lab.id}: a test has no call, but the solution has no main method.`);
    else good.results.forEach((r, i) => { if (!r.pass) errors.push(`${lab.id}, test ${i + 1}: should be ${JSON.stringify(lab.tests[i].expect)}, but the solution gives ${say(r)}`); });
    const start = await engine.run({ ...lab, code: lab.starter });
    if (start.results.length === lab.tests.length && start.results.every((r) => r.pass)) errors.push(`${lab.id}: the starting code already passes every test.`);
  }
  engine.stop();
}));

if (errors.length) {
  console.error("\nPlease fix these labs:\n" + errors.map((e) => "  ✖ " + e).join("\n") + "\n");
  process.exit(1);
}
console.log(labs.length ? `Labs checked: ${labs.map((l) => l.id).join(", ")}. Every solution passes its tests.` : "No labs to check.");
