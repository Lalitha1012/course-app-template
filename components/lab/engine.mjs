/**
 * Runs lab code against test cases. Used by the site (LabGame.tsx) and by `npm run build`.
 * Everything happens in workers on the student's own device. Nothing is sent to a server.
 */
const LIMIT = { config: 2000, javascript: 2000, java: 4000, python: 5000 };
const MAX_OUTPUT = 20000;

/* ---------- Workers ---------- */
/** A worker that answers one question at a time and is thrown away if it takes too long. */
class Box {
  constructor(start) { this.start = start; this.n = 0; }
  ask(message, ms) {
    this.worker ??= this.start();
    const w = this.worker, id = ++this.n;
    let printed = "";
    return new Promise((resolve) => {
      const finish = (r) => { clearTimeout(timer); this.cancel = undefined; w.onmessage = w.onerror = null; resolve({ ...r, printed }); };
      const kill = (r) => { finish(r); this.stop(); };
      const timer = ms && setTimeout(() => kill({ timeout: true }), ms);
      this.cancel = () => finish({ stopped: true });
      w.onerror = (e) => kill({ broken: e?.message || "The code runner could not start." });
      w.onmessage = ({ data }) => {
        if (data.print !== undefined) {
          printed += data.print;
          if (printed.length > MAX_OUTPUT) { printed = printed.slice(0, MAX_OUTPUT) + "…"; kill({ flood: true }); }
        } else if (data.id === id) finish(data);
      };
      w.postMessage({ ...message, id });
    });
  }
  stop() { this.worker?.terminate(); this.worker = undefined; const c = this.cancel; this.cancel = undefined; c?.(); }
}

/* ---------- Comparing answers ---------- */
const NUMBER = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const tokens = (s) => s.match(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|[\p{L}_$][\p{L}\p{N}_$]*|\S/gu) ?? [];
const unquote = (s) => (/^(["']).*\1$/s.test(s) ? s.slice(1, -1) : s);
/** Same value? Spaces and quote style don't matter, and 0.1 + 0.2 counts as 0.3. */
export function sameValue(got, want, lang) {
  const a = tokens(got), b = tokens(want);
  return a.length === b.length && a.every((x, i) => {
    const y = b[i];
    if (x === y) return true;
    if (NUMBER.test(x) && NUMBER.test(y)) {
      if (lang === "java" && /[.eE]/.test(x) !== /[.eE]/.test(y)) return false; // 3 is an int, 3.0 is a double
      const p = Number(x), q = Number(y);
      return Math.abs(p - q) <= 1e-6 * Math.max(1, Math.abs(p), Math.abs(q));
    }
    return /^["']/.test(x) && /^["']/.test(y) && unquote(x) === unquote(y);
  });
}
/** Same printed output? Spaces at the end of a line and empty lines at the end don't matter. */
const tidy = (s) => s.replace(/\r/g, "").split("\n").map((l) => l.trimEnd()).join("\n").trimEnd();
export const sameOutput = (got, want) => tidy(got) === tidy(want);
const looksLikeCode = (s) => NUMBER.test(s) || /^(true|false|null|undefined|None|True|False|NaN)$/.test(s) || /^[[{(].*[\]})]$/s.test(s);

function judge(test, r, lang) {
  const out = { printed: r.printed, error: r.error ?? undefined, line: r.line ?? undefined, timeout: r.timeout, flood: r.flood, broken: r.broken, stopped: r.stopped };
  if (out.error || r.timeout || r.flood || r.broken || r.stopped) return { ...out, pass: false };
  if (!test.call) return { ...out, got: tidy(r.printed), pass: sameOutput(r.printed, test.expect) };
  if (r.value == null) return { ...out, got: "", pass: false }; // the program ended early
  if (r.isText && lang !== "java") {
    // Text where a number or list was expected is a real mistake: "3" is not 3.
    const code = looksLikeCode(test.expect);
    return { ...out, got: code ? JSON.stringify(r.value) : r.value, pass: code ? false : r.value === test.expect || r.value === unquote(test.expect) };
  }
  return { ...out, got: r.value, pass: r.value === test.expect || sameValue(r.value, test.expect, lang) };
}

/* ---------- Java: one extra class that calls the student's code ---------- */
const noComments = (s) => s.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)+'|\/\*[\s\S]*?\*\/|\/\/.*/g, (m) => (m[0] === '"' || m[0] === "'" ? '""' : m.replace(/[^\n]/g, " ")));
/** Only the outer classes: a class inside another class can't be the main one. */
const classes = (s) => [...s.matchAll(/\b(public\s+)?(?:(?:abstract|final|sealed)\s+)*(?:class|interface|record|enum)\s+(\w+)/g)]
  .map((m) => ({ name: m[2], open: !!m[1], at: m.index }))
  .filter((c) => { let depth = 0; for (const x of s.slice(0, c.at)) depth += x === "{" ? 1 : x === "}" ? -1 : 0; return depth === 0; });
export function javaSources(code, tests) {
  const plain = noComments(code), all = classes(plain);
  const file = (all.find((c) => c.open) ?? all[0])?.name ?? "Main";
  const main = /\bstatic\s+(?:public\s+)?void\s+main\s*\(/.exec(plain);
  const mainClass = main && all.filter((c) => c.at < main.index).pop()?.name;
  const parent = all.find((c) => c.name === "Main" || c.name === "Solution")?.name;
  const body = tests.map((t, i) => `  static void t${i}() throws Throwable {
    ${t.setup ?? ""}
    ${t.call ? `show(${t.call});` : t.setup ? "" : mainClass ? `${mainClass}.main(new String[0]);` : ''}
  }`).join("\n");
  return {
    file: `${file}.java`,
    hasMain: !!mainClass,
    sources: {
      [`${file}.java`]: code,
      "LabTests__.java": `import java.util.*;
import java.util.function.*;
import java.util.stream.*;
class LabTests__ ${parent ? `extends ${parent} ` : ""}{
  static void show(Object o) {
    String s = o != null && o.getClass().isArray() ? Arrays.deepToString(new Object[] { o }) : null;
    System.out.print("\\u0005" + (s == null ? String.valueOf(o) : s.substring(1, s.length() - 1)));
  }
${body}
  public static void main(String[] a) {
    try {
      switch (Integer.parseInt(a[0])) {
${tests.map((_, i) => `        case ${i}: t${i}(); break;`).join("\n")}
      }
    } catch (Throwable e) {
      int line = 0;
      try { for (StackTraceElement s : e.getStackTrace()) if ("${file}.java".equals(s.getFileName()) && s.getLineNumber() > 0) { line = s.getLineNumber(); break; } } catch (Throwable x) { }
      System.out.print("\\u0006" + line + " " + e);
    }
    System.out.flush();
  }
}
`,
    },
  };
}

/* ---------- One runner per language, kept for the whole visit ---------- */
export function createEngine(spawn) {
  const boxes = {};
  const box = (name) => (boxes[name] ??= new Box(() => spawn(name)));
  let job = 0;

  /** Runs the tests in order. `on.status` hears "loading", "compiling", "running"; `on.test` gets each result. */
  async function run({ lang, code, tests, files, helpers, echo }, on = {}) {
    for (const b of Object.values(boxes)) if (b.cancel) b.stop(); // a new press replaces the old one
    const mine = ++job, gone = () => mine !== job;
    const results = [];
    const add = (r) => { if (!gone()) { results.push(r); on.test?.(results.length - 1, r); } };
    /** Two tests that never end are enough: don't make the student wait for the rest. */
    const enough = () => results.filter((r) => r.timeout).length >= 2;
    const end = (x = {}) => ({ ...x, stopped: gone(), results });

    if (lang === "javascript") {
      on.status?.("running");
      for (const t of tests) {
        const b = box("javascript");
        const r = await b.ask({ code, setup: t.setup, call: t.call, input: t.input }, LIMIT.javascript);
        b.stop();
        if (gone()) return end();
        if (r.broken) return end({ broken: r.broken });
        add(judge(t, r, lang));
        if (enough()) break;
      }
      return end();
    }

    if (lang === "yaml" || lang === "text") {
      on.status?.("running");
      for (const t of tests) {
        const r = await box("config").ask({ code, yaml: lang === "yaml", helpers, setup: t.setup, call: t.call }, LIMIT.config);
        if (gone()) return end();
        if (r.broken) return end({ broken: r.broken });
        if (r.broke) return end({ compile: [{ line: r.line, message: r.error }] }); // the file itself can't be read
        add(judge(t, r, lang));
        if (enough()) break;
      }
      return end();
    }

    if (lang === "python") {
      const b = box("python");
      const packages = /\b(pandas|numpy)\b/.test([code, ...tests.flatMap((t) => [t.setup, t.call])].join("\n"));
      for (const t of tests) {
        if (!b.worker || (packages && !b.packages)) {
          on.status?.("loading");
          const r = await b.ask({ load: true, packages });
          if (gone()) return end();
          if (r.broken) { b.stop(); return end({ broken: r.broken }); }
          b.packages = packages;
        }
        on.status?.("running");
        const r = await b.ask({ code, setup: t.setup, call: t.call, input: t.input, files, echo }, LIMIT.python);
        if (gone()) return end();
        if (r.broken) { b.stop(); return end({ broken: r.broken }); }
        add(judge(t, r, lang));
        if (enough()) break;
      }
      return end();
    }

    const j = javaSources(code, tests);
    if (tests.some((t) => !t.call && !t.setup) && !j.hasMain) return end({ noMain: true });
    const c = box("java-compile");
    if (!c.worker) {
      on.status?.("loading");
      const r = await c.ask({ load: true });
      if (gone()) return end();
      if (r.broken) { c.stop(); return end({ broken: r.broken }); }
    }
    on.status?.("compiling");
    const built = await c.ask({ sources: j.sources, main: "LabTests__" }, 60000);
    if (gone()) return end();
    if (!built.wasm) {
      if (built.broken) c.stop(); // start clean next time
      const all = built.problems ?? [], own = all.filter((p) => !p.file?.endsWith("LabTests__.java"));
      if (!all.length) return end({ broken: built.broken || "The Java compiler stopped without a message." });
      return end({ compile: own.length ? own : [...new Set(all.map((p) => p.message.replace(/\n\s*location: class LabTests__/, "")))].map((message) => ({ message })), signature: !own.length });
    }
    on.status?.("running");
    for (const [i, t] of tests.entries()) {
      const r = await box("java-run").ask({ wasm: built.wasm, test: i, input: t.input, file: j.file }, LIMIT.java);
      if (gone()) return end();
      if (r.broken) return end({ broken: r.broken });
      const m = /[\u0005\u0006]/.exec(r.printed);
      if (m) {
        const rest = r.printed.slice(m.index + 1);
        r.printed = r.printed.slice(0, m.index);
        if (m[0] === "\u0005") r.value = rest;
        else { const [, line, message] = /^(\d+) ([\s\S]*)$/.exec(rest); r.error = message.replace(/^java\.(lang|util)\./, ""); r.line = Number(line) || undefined; }
      } else if (r.error) r.error = r.error.replace(/^java\.(lang|util)\./, "");
      add(judge(t, r, lang));
      if (enough()) break;
    }
    return end();
  }
  return { run, stop() { job++; for (const b of Object.values(boxes)) b.stop(); } };
}
