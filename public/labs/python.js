// Runs Python labs with Pyodide (real Python in the browser). Files are in ./python.
// packages.zip holds pandas and numpy. It is loaded only when a lab uses them.
const base = self.pythonFiles ?? new URL("./python/", self.location.href).href;
const HELPERS = `
import sys, io, os, builtins, traceback, contextlib
class _Out(io.TextIOBase):
    def writable(self): return True
    def write(self, s):
        _emit(s)
        return len(s)
def _plain(v):
    t = type(v).__module__.split(".")[0]
    if t == "numpy":
        return v.tolist() if hasattr(v, "tolist") else v
    if t == "pandas":
        n = type(v).__name__
        if n == "DataFrame": return [{k: _plain(x) for k, x in r.items()} for r in v.to_dict("records")]
        if n == "Series": return _plain(v.tolist()) if type(v.index).__name__ == "RangeIndex" else {_plain(k): _plain(x) for k, x in v.to_dict().items()}
        if n.endswith("Index"): return _plain(v.tolist())
        return v
    if type(v) is list: return [_plain(x) for x in v]
    if type(v) is tuple: return tuple(_plain(x) for x in v)
    if type(v) is dict: return {_plain(k): _plain(x) for k, x in v.items()}
    return v
def _run(code, setup, call, given, files, echo):
    for name, body in files.items():
        with open(name, "w") as f: f.write(body)
    sys.stdin = io.StringIO(given)
    def ask(prompt=""):
        if echo: _emit(str(prompt))
        s = sys.stdin.readline()
        if not s: raise EOFError("input() was called, but there is no more input")
        return s.rstrip("\\n")
    ns = {"__name__": "__main__", "input": ask}
    out = _Out()
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            exec(compile(code, "your code", "exec"), ns)
            if setup: exec(compile(setup, "the test", "exec"), ns)
            if not call: return [None, None, False, None]
            v = _plain(eval(compile(call.strip(), "the test", "eval"), ns))
            return [None, v if type(v) is str else repr(v), type(v) is str, None]
    except BaseException as e:
        if isinstance(e, SystemExit): return [None, None, False, None]
        line = None
        if isinstance(e, SyntaxError) and e.filename == "your code": line = e.lineno
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == "your code": line = f.lineno
        msg = e.msg if isinstance(e, SyntaxError) else str(e)
        return [type(e).__name__ + (": " + msg if msg else ""), None, False, line]
`;
let py, run, packages;

self.onmessage = async ({ data }) => {
  const { id } = data;
  try {
    if (!py) {
      importScripts(base + "pyodide.js");
      py = await loadPyodide({ indexURL: base });
      let buffer = "";
      const send = () => { if (buffer) postMessage({ print: buffer }); buffer = ""; };
      self.flushPrint = send;
      py.globals.set("_emit", (s) => { buffer += s; if (buffer.length > 200) send(); });
      py.runPython(HELPERS);
      run = py.globals.get("_run");
    }
    if (data.packages && !packages) {
      const r = await fetch(base + "packages.zip");
      if (!r.ok) throw new Error(`packages.zip: ${r.status}`);
      py.unpackArchive(await r.arrayBuffer(), "zip", { extractDir: py.runPython("import site; site.getsitepackages()[0]") });
      py.runPython("import importlib; importlib.invalidate_caches()\nimport pandas");
      packages = true;
    }
    if (data.load) return postMessage({ id });
    const files = py.toPy(data.files ?? {});
    const r = run(data.code, data.setup ?? "", data.call ?? "", data.input ?? "", files, !!data.echo);
    const [error, value, isText, line] = r.toJs();
    r.destroy(); files.destroy();
    self.flushPrint();
    postMessage({ id, error, value, isText, line });
  } catch (e) {
    postMessage({ id, broken: String(e?.message ?? e) });
  }
};
