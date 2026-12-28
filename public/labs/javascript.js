// Runs one test of a JavaScript lab. The page starts a new copy of this worker for every test.
const text = (v) => {
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "function") return "[function]";
  if (v instanceof Error) return String(v);
  if (v instanceof Map) return "Map" + text([...v]);
  if (v instanceof Set) return "Set" + text([...v]);
  if (Array.isArray(v)) return "[" + v.map(text).join(", ") + "]";
  if (v && typeof v === "object") return "{ " + Object.entries(v).map(([k, x]) => `${k}: ${text(x)}`).join(", ") + " }";
  if (Object.is(v, -0)) return "0";
  return String(v);
};
const print = (...a) => postMessage({ print: a.map((x) => (typeof x === "string" ? x : text(x))).join(" ") + "\n" });
console.log = console.info = console.warn = console.error = print;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

self.onmessage = async ({ data }) => {
  const { id, code, setup, call, input } = data;
  const lines = (input ?? "").split("\n");
  self.prompt = () => (lines.length ? lines.shift() : null);
  self.alert = print;
  try {
    const f = new AsyncFunction(`${code}\n;${setup ?? ""}\n;${call ? `return [(${call}\n)]` : ""}\n//# sourceURL=student.js`);
    const r = await f();
    const v = r && (await r[0]);
    postMessage({ id, value: r && (typeof v === "string" ? v : text(v)), isText: typeof v === "string" });
  } catch (e) {
    const at = /student\.js:(\d+)/.exec(e?.stack ?? "");
    const line = at ? at[1] - 2 : undefined;
    postMessage({ id, error: e instanceof Error ? `${e.name}: ${e.message}` : `Error: ${text(e)}`, line: line >= 1 && line <= code.split("\n").length ? line : undefined });
  }
};
