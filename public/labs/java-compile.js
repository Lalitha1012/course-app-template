// Compiles Java in the browser: javac turns the source into classes, TeaVM turns those into WebAssembly.
import { load } from "./java/compiler.wasm-runtime.js";

const get = async (f) => {
  const r = await fetch(new URL("./java/" + f, import.meta.url));
  if (!r.ok) throw new Error(`${f}: ${r.status}`);
  return new Int8Array(await r.arrayBuffer());
};
let javac, problems = [];

self.onmessage = async ({ data }) => {
  const { id } = data;
  try {
    if (!javac) {
      const [wasm, sdk, lib] = await Promise.all(["compiler.wasm", "compile-classlib-teavm.bin", "runtime-classlib-teavm.bin"].map(get));
      javac = (await load(wasm)).exports.createCompiler();
      javac.setSdk(sdk);
      javac.setTeaVMClasslib(lib);
      javac.onDiagnostic((d) => problems.push({ error: d.severity === "error", file: d.fileName && String(d.fileName), line: Number(d.lineNumber) || undefined, message: String(d.message ?? "") }));
    }
    if (data.load) return postMessage({ id });
    problems = [];
    javac.clearSourceFiles();
    for (const [name, text] of Object.entries(data.sources)) javac.addSourceFile(name, text);
    const ok = javac.compile() && javac.generateWebAssembly({ outputName: "app", mainClass: data.main, optimizationLevel: "SIMPLE" });
    postMessage({ id, wasm: ok ? javac.getWebAssemblyOutputFile("app.wasm") : undefined, problems: problems.filter((p) => p.error) });
  } catch (e) {
    postMessage({ id, broken: String(e?.message ?? e) });
  }
};
