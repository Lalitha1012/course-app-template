// Lets the browser workers in public/labs run inside Node, for `npm run build`.
import { readFile, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parentPort, workerData } from "node:worker_threads";
import vm from "node:vm";

const url = pathToFileURL(workerData.file).href;
globalThis.self = globalThis;
globalThis.location = { href: url };
globalThis.pythonFiles = join(dirname(workerData.file), "python") + "/"; // Pyodide wants plain paths in Node
globalThis.require = createRequire(url);
globalThis.postMessage = (m) => parentPort.postMessage(m);
const path = (u) => (String(u).startsWith("file:") ? fileURLToPath(String(u)) : resolve(dirname(workerData.file), u));
globalThis.fetch = (u) => new Promise((ok) => readFile(path(u), (e, b) => ok(e ? new Response(null, { status: 404 }) : new Response(b))));
globalThis.importScripts = (u) => vm.runInThisContext(readFileSync(path(u), "utf8"), { filename: u, importModuleDynamically: vm.constants.USE_MAIN_CONTEXT_DEFAULT_LOADER });
const early = [];
parentPort.on("message", (data) => (self.onmessage ? self.onmessage({ data }) : early.push(data)));
if (workerData.module) await import(url);
else importScripts(workerData.file);
for (const data of early.splice(0)) self.onmessage({ data });
