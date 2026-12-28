// Runs one test of a compiled Java lab. Every test gets a fresh copy of the program.
import { load } from "./java/compiler.wasm-runtime.js";

// In the browser these stop the program at once, so Java code can't catch them. Say what Java calls them.
const javaName = (e) => {
  const m = String(e?.message ?? e);
  if (e instanceof RangeError || /call stack|recursion/i.test(m)) return "StackOverflowError";
  if (!(e instanceof WebAssembly.RuntimeError)) return m;
  if (/bounds/i.test(m)) return "ArrayIndexOutOfBoundsException";
  if (/null/i.test(m)) return "NullPointerException";
  return m;
};
let names; // turns WebAssembly positions back into Java line numbers
self.onmessage = async ({ data }) => {
  const { id, wasm, test, input } = data;
  let buffer = "", trace;
  const send = () => { if (buffer) postMessage({ print: buffer }); buffer = ""; };
  const put = (c) => { buffer += String.fromCharCode(c & 65535); if (buffer.length > 200) send(); };
  try {
    names ??= new Int8Array(await (await fetch(new URL("./java/compiler.wasm-deobfuscator.wasm", import.meta.url))).arrayBuffer());
    const given = new TextEncoder().encode(input ?? "");
    let at = 0;
    const program = await load(wasm, {
      stackDeobfuscator: { enabled: true, infoLocation: "embedded", path: names },
      installImports(o) {
        trace = o.teavm.takeStackTrace;
        o.teavmConsole = { ...o.teavmConsole, readStdin: () => (at < given.length ? given[at++] : -1), putcharStdout: put, putcharStderr: put };
        // Reading and writing files is not part of the labs.
        const none = () => { throw new Error("Files are not available in this lab"); };
        o.teavmFile = new Proxy({}, { get: (_, k) => (k === "loadFileSystem" ? () => null : k === "saveFileSystem" || k === "setActiveProgram" ? () => {} : none), has: () => true });
      },
    });
    await new Promise((done, fail) => { try { program.exports.main([String(test)], (e) => (e ? fail(e) : done())); } catch (e) { fail(e); } });
    send();
    postMessage({ id });
  } catch (e) {
    send();
    let line;
    try {
      const RealError = Error;
      globalThis.Error = function () { return { stack: e.stack }; }; // ask for the lines of this error, not a new one
      try { line = trace(null).getStack().find((f) => f.file === data.file && f.line > 0)?.line; } finally { globalThis.Error = RealError; }
    } catch { /* no line number */ }
    // A method that returns a value but has only an endless loop can't even be loaded.
    postMessage(e instanceof WebAssembly.CompileError ? { id, timeout: true } : { id, error: javaName(e), line });
  }
};
