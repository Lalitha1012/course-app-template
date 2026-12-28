// Shows the files made by `npm run build:college` the way a college web server would.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const out = resolve(dirname(fileURLToPath(import.meta.url)), "..", "out");
if (!existsSync(join(out, "INSTALL-FOR-IT.txt"))) { console.error("Run npm run build:college first."); process.exit(1); }
const base = readFileSync(join(out, ".htaccess"), "utf8").match(/ErrorDocument 404 (.*)\/404\.html/)[1];
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".wasm": "application/wasm", ".json": "application/json", ".zip": "application/zip", ".md": "text/plain; charset=utf-8" };
const port = Number(process.env.PORT) || 4000;
createServer((req, res) => {
  let path = "";
  try { path = decodeURIComponent(req.url.split("?")[0]); } catch { /* bad address: 404 below */ }
  if (base && path === base) { res.writeHead(301, { Location: base + "/" }).end(); return; }
  let file = path.startsWith(base + "/") ? resolve(out, "." + path.slice(base.length)) : "";
  if (file !== out && !file.startsWith(out + sep)) file = "";
  if (file && existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) { res.writeHead(301, { Location: base + file.slice(out.length).split(sep).join("/") + "/" }).end(); return; }
    file = join(file, "index.html");
  }
  const ok = file && existsSync(file);
  if (!ok) file = join(out, "404.html");
  res.writeHead(ok ? 200 : 404, { "Content-Type": types[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
}).listen(port, "127.0.0.1", () => console.log(`Open http://localhost:${port}${base}/   (Ctrl+C to stop)`));
