// Runs before `npm run dev` and `npm run build`.
// 1. Checks the unit files for the mistakes that are easiest to make.
// 2. Writes content/generated.ts: the games in each unit (for star totals) and the picture names.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "content");
const errors = [];
const games = {};
const seen = new Map();
const letters = new Map();
const registry = readFileSync(join(dir, "course.tsx"), "utf8");

for (const f of readdirSync(dir).filter((f) => /^unit-.*\.tsx$/.test(f)).sort()) {
  const src = readFileSync(join(dir, f), "utf8");
  const slug = src.match(/\bslug:\s*"([^"]+)"/)?.[1];
  const letter = src.match(/\bletter:\s*"([^"]+)"/)?.[1];
  if (!slug || !letter) { errors.push(`${f}: letter and slug must be plain "quoted" text.`); continue; }
  if (!/^[a-z0-9-]+$/.test(slug)) errors.push(`${f}: slug "${slug}" may only use a-z, 0-9 and dashes.`);
  if (games[slug]) errors.push(`${f}: slug "${slug}" is already used by another unit.`);
  if (letters.has(letter)) errors.push(`${f}: letter "${letter}" is already used in ${letters.get(letter)}.`);
  letters.set(letter, f);
  if (!registry.includes(`"./${f.replace(/\.tsx$/, "")}"`)) errors.push(`${f}: not imported in content/course.tsx, so it won't appear on the site.`);
  const tags = [...src.matchAll(/<\w+Game\b/g)].length;
  games[slug] = [...src.matchAll(/<\w+Game\s+id="([^"]+)"/g)].map((m) => m[1]);
  if (tags !== games[slug].length) errors.push(`${f}: every game needs id="..." as its first property.`);
  for (const id of games[slug]) {
    if (seen.has(id)) errors.push(`${f}: game id "${id}" is already used in ${seen.get(id)}. Ids must be unique.`);
    seen.set(id, f);
  }
  for (const [, name] of src.matchAll(/<Photo\s+src="([^"]+)"/g))
    if (!existsSync(join(root, "public/photos", `${name}.webp`))) errors.push(`${f}: public/photos/${name}.webp is missing.`);
}

const pics = readdirSync(join(root, "public/pics")).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5)).sort();
writeFileSync(join(dir, "generated.ts"), `// Written by scripts/prepare.mjs. Do not edit by hand.
export const gameIndex: Record<string, string[]> = ${JSON.stringify(games, null, 2)};
export type PicName =
${pics.map((p) => `  | "${p}"`).join("\n")};
`);

if (errors.length) {
  console.error("\nPlease fix these before building:\n" + errors.map((e) => "  ✖ " + e).join("\n") + "\n");
  process.exit(1);
}
console.log("Units ready:", Object.entries(games).map(([k, v]) => `${k} (${v.length} games)`).join(", "));
