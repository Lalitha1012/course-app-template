// Makes a zip of plain files that any college web server can host.
//   npm run build:college                 the site has its own address:  https://java101.college.edu/
//   npm run build:college -- /java101     the site is in a subfolder:    https://www.college.edu/java101/
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const parts = (process.argv[2] ?? "").split("/").filter(Boolean);
if (process.argv.length > 3 || parts.some((p) => !/^[A-Za-z0-9_-]+$/.test(p) || /^[A-Za-z]$/.test(parts[0]))) {
  console.error(`"${process.argv.slice(2).join(" ")}" is not a folder address. Give only the part after the server name, like java101 or /courses/java101 (letters, numbers, - and _).
On Windows Git Bash, leave out the first slash.`);
  process.exit(1);
}
const base = parts.length ? "/" + parts.join("/") : "";
const next = (args) => spawnSync(process.execPath, args, { cwd: root, stdio: "inherit", env: { ...process.env, STATIC_SITE: "1", BASE_PATH: base } }).status;
if (next([join(root, "scripts/prepare.mjs")]) !== 0 || next([join(root, "node_modules/next/dist/bin/next"), "build"]) !== 0 || next([join(root, "scripts/check-labs.mjs")]) !== 0) process.exit(1);

const out = join(root, "out");
// The upload needs only the languages this course uses. labs.json was for the check above.
const labs = JSON.parse(readFileSync(join(out, "labs.json"), "utf8"));
const drop = (...names) => names.forEach((n) => rmSync(join(out, n), { recursive: true, force: true }));
drop("labs.json");
if (!labs.some((l) => l.lang === "java")) drop("labs/java", "labs/java-compile.js", "labs/java-run.js");
if (!labs.some((l) => l.lang === "python")) drop("labs/python", "labs/python.js");
if (!labs.some((l) => l.lang === "yaml" || l.lang === "text")) drop("labs/config", "labs/config.js");
if (!labs.length) drop("labs");

const settings = readFileSync(join(root, "content/course.config.ts"), "utf8");
const pick = (k) => settings.match(new RegExp(`\\b${k}:\\s*"([^"]+)"`))?.[1] ?? "course";

writeFileSync(join(out, "web.config"), `<?xml version="1.0" encoding="UTF-8"?>
<!-- For Microsoft IIS: default page, file types, 404 page. -->
<configuration>
  <system.webServer>
    <defaultDocument enabled="true"><files><clear /><add value="index.html" /></files></defaultDocument>
    <staticContent>
      <remove fileExtension=".webp" /><mimeMap fileExtension=".webp" mimeType="image/webp" />
      <remove fileExtension=".woff2" /><mimeMap fileExtension=".woff2" mimeType="font/woff2" />
      <remove fileExtension=".wasm" /><mimeMap fileExtension=".wasm" mimeType="application/wasm" />
      <remove fileExtension=".bin" /><mimeMap fileExtension=".bin" mimeType="application/octet-stream" />
      <remove fileExtension=".zip" /><mimeMap fileExtension=".zip" mimeType="application/zip" />
      <remove fileExtension=".json" /><mimeMap fileExtension=".json" mimeType="application/json" />
      <remove fileExtension=".md" /><mimeMap fileExtension=".md" mimeType="text/plain" />
    </staticContent>
    <httpErrors errorMode="Custom" existingResponse="Replace">
      <remove statusCode="404" /><error statusCode="404" path="${base}/404.html" responseMode="ExecuteURL" />
    </httpErrors>
  </system.webServer>
</configuration>
`);
writeFileSync(join(out, ".htaccess"), `# For Apache: default page, file types, 404 page. Needs AllowOverride.
DirectoryIndex index.html
ErrorDocument 404 ${base}/404.html
AddType image/webp .webp
AddType font/woff2 .woff2
AddType application/wasm .wasm
AddType application/octet-stream .bin
AddType application/zip .zip
AddType application/json .json
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE application/wasm
</IfModule>
`);
const unit = readdirSync(out, { withFileTypes: true }).find((d) => d.isDirectory() && readdirSync(join(out, d.name)).includes("cheatsheet"))?.name;
const labSteps = labs.length ? [["/labs/LICENSES.txt", "a text page"], ["a lesson with a lab", "Check my code shows test results"]] : [];
writeFileSync(join(out, "INSTALL-FOR-IT.txt"), `${pick("code")}: ${pick("title")}
Static course website. HTML, CSS, JavaScript and pictures only.
No database, server code, logins or cookies. No student data is sent to the server.
${labs.length ? `The code labs run on the student's own device, in the browser. Students' code is never sent here.
The labs folder holds the free software that does this (its licenses are in labs/LICENSES.txt).
` : ""}
THIS COPY WORKS ONLY AT THIS ADDRESS
  ${base ? `https://<your server>${base}/` : "https://<its own address>/   (not in a subfolder)"}
For any other folder, ask the instructor for a new copy built for that folder.

INSTALL
1. Copy everything in this zip, including the _next folder, web.config and .htaccess,
   to the folder that serves the address above.
     IIS example:            C:\\inetpub\\wwwroot${base.replaceAll("/", "\\") || "\\course"}
     Apache, nginx example:  /var/www/${base ? "html" + base : "course"}
2. IIS reads web.config by itself. If IIS shows error 500.19, those settings are locked on the
   server: delete web.config and set these in IIS Manager: default page index.html, and the types
   .webp image/webp, .woff2 font/woff2, .wasm application/wasm, .bin application/octet-stream.
   Apache reads .htaccess if AllowOverride is on. If not, copy its lines into the site settings.
   nginx: add   error_page 404 ${base}/404.html;
3. Use HTTPS.
4. To show the site inside Blackboard, Canvas or Moodle, do not send X-Frame-Options for this
   site. If a rule is required, use:
     Content-Security-Policy: frame-ancestors 'self' https://<your LMS address>
${labs.length ? `5. The code labs need workers and WebAssembly. If your server sends a script-src policy, include
     script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'; worker-src 'self'
` : ""}
CHECK
${[["/", "the course map, with pictures"], [`/${unit}/1/`, "a lesson. Press Next: the picture changes."], [`/${unit}/cheatsheet/`, "a cheat sheet"], ...labSteps, ["/no-such-page/", 'a "Page not found" page']].map(([p, t]) => "  " + (p[0] === "/" ? base + p : p).padEnd(52) + t).join("\n")}

UPDATE
Replace all the files with the ones from the new zip. Nothing needs restarting.
`);

/* A small zip writer, so this works the same on Windows, Mac and Linux. */
const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name)).sort();
const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const now = new Date();
const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
const body = [], index = [];
let at = 0;
for (const f of files) {
  const data = readFileSync(f), name = Buffer.from(relative(out, f).split(sep).join("/")), packed = deflateRawSync(data);
  const h = Buffer.alloc(26);
  [[20, 0], [0x800, 2], [8, 4], [time, 6], [date, 8]].forEach(([v, o]) => h.writeUInt16LE(v, o));
  h.writeUInt32LE(crc(data), 10); h.writeUInt32LE(packed.length, 14); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(name.length, 22);
  const extra = Buffer.alloc(14); extra.writeUInt32LE(at, 10);
  body.push(Buffer.from("PK\x03\x04", "latin1"), h, name, packed);
  index.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), h, extra, name);
  at += 30 + name.length + packed.length;
}
const dir = Buffer.concat(index), end = Buffer.alloc(22);
end.write("PK\x05\x06", 0, "latin1"); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
mkdirSync(join(root, "college-upload"), { recursive: true });
const zip = `${pick("storageKey")}-for-${parts.length ? parts.join("-") : "own-address"}.zip`;
const zipBytes = Buffer.concat([...body, dir, end]);
writeFileSync(join(root, "college-upload", zip), zipBytes);
console.log(`
✓ Send this file to your college IT: college-upload/${zip} (${(zipBytes.length / 1e6).toFixed(1)} MB)
  It works only at ${base ? `https://<server>${base}/` : "its own address, not in a subfolder"}
  Look at it first: npm run preview:college`);
