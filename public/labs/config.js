// Checks YAML and other text files (firewall rules, Dockerfiles, worksheets ...).
// Tests are short JavaScript expressions about the student's file. They can use:
//   text, lines        the file as text, and its lines without comments and blank lines
//   has("words")       is there such a line? Spaces don't matter. has(/pattern/) also works.
//   doc, docs          the parsed YAML (docs: every part between --- lines)
//   get("a.b.0.c")     a value in the YAML, or "nothing" if it isn't there. get("a.b", other) looks inside other.
//   kind("Service")    the Kubernetes object of that kind
//   ip                 ip.contains("10.0.0.0/24", "10.0.0.7"), ip.network, ip.broadcast, ip.hosts, ip.mask
// and anything defined in the lab's `helpers`.
importScripts("config/js-yaml.min.js");

const NOTHING = "nothing";
const num = (a) => {
  const p = String(a).trim().split(".");
  if (p.length !== 4 || p.some((x) => !/^\d{1,3}$/.test(x) || Number(x) > 255)) throw new Error(`"${a}" is not an IPv4 address`);
  return p.reduce((n, x) => n * 256 + Number(x), 0);
};
const dots = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join(".");
const block = (c) => {
  const [a, bits = "32"] = String(c).trim().split("/");
  if (!/^\d{1,2}$/.test(bits) || Number(bits) > 32) throw new Error(`"${c}" is not a network such as 10.0.0.0/24`);
  const size = 2 ** (32 - Number(bits)), first = Math.floor(num(a) / size) * size;
  return { first, last: first + size - 1, size };
};
const ip = {
  contains: (net, a) => { const b = block(net), n = num(a); return n >= b.first && n <= b.last; },
  network: (net) => dots(block(net).first),
  broadcast: (net) => dots(block(net).last),
  mask: (net) => dots(2 ** 32 - block(net).size),
  hosts: (net) => { const { size } = block(net); return size > 2 ? size - 2 : size; },
};
const show = (v) => {
  if (v === undefined || v === null) return NOTHING;
  if (Array.isArray(v)) return `[${v.map(show).join(", ")}]`;
  if (typeof v === "object") return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${show(x)}`).join(", ")} }`;
  return String(v);
};

self.onmessage = ({ data }) => {
  const { id, code, yaml, helpers, setup, call } = data;
  const lines = code.split("\n").map((l) => l.replace(/(^|\s)#.*$/, "").trim()).filter(Boolean);
  let docs = [];
  if (yaml) {
    try { docs = jsyaml.loadAll(code).filter((d) => d !== null && d !== undefined); }
    catch (e) { return postMessage({ id, broke: true, error: String(e.reason ?? e.message), line: e.mark ? e.mark.line + 1 : undefined }); }
  }
  const words = (s) => s.trim().split(/\s+/).join(" ");
  const get = (path, from = docs[0]) => String(path).split(".").reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), from);
  const scope = {
    text: code, lines, docs, doc: docs[0], get, ip,
    has: (x) => lines.some((l) => (x instanceof RegExp ? x.test(l) : words(l) === words(x))),
    kind: (k) => docs.find((d) => d?.kind === k),
  };
  try {
    const f = new Function(...Object.keys(scope), `${helpers ?? ""}\n;${setup ?? ""}\n;return (${call}\n);`);
    const v = f(...Object.values(scope));
    // Numbers and text are kept apart: in YAML, port: "80" is not port: 80.
    postMessage({ id, value: show(v), isText: typeof v === "string" });
  } catch (e) {
    // Reading a part of the file that isn't there yet is normal while a student works.
    if (e instanceof TypeError && /undefined|null/.test(e.message)) postMessage({ id, value: NOTHING, isText: false });
    else postMessage({ id, error: e.message });
  }
};
