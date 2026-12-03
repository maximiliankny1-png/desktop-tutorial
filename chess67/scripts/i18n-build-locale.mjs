// Turns a translation in "index|text" lines into public/locales/<code>.json.
//   node scripts/i18n-build-locale.mjs <code> <file.txt> [keys.txt]
// Lines are matched by their index in src/locales/en.json (or in keys.txt, an "index|English" list the translation
// was made against), so a skipped or doubled line can't shift the rest. "k:English|text" lines give a key directly.
// Existing translations in public/locales/<code>.json are kept unless the file gives a new one.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [code, file, keysFile] = process.argv.slice(2);
const en = Object.keys(JSON.parse(readFileSync(join(root, "src", "locales", "en.json"), "utf8")));
const order = keysFile ? [] : en;
if (keysFile)
  for (const l of readFileSync(keysFile, "utf8").split(/\r?\n/)) {
    const m = l.match(/^(\d+)\|(.*)$/);
    if (m) order[Number(m[1])] = m[2];
  }
mkdirSync(join(root, "public", "locales"), { recursive: true });
const target = join(root, "public", "locales", `${code}.json`);
let out = {};
try {
  out = JSON.parse(readFileSync(target, "utf8"));
} catch {
  /* a new language */
}
for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
  const k = line.match(/^k:(.*?)\|(.*)$/);
  if (k) {
    out[k[1]] = k[2].trim();
    continue;
  }
  const m = line.match(/^(\d+)\|(.*)$/);
  if (!m || order[Number(m[1])] === undefined) continue;
  out[order[Number(m[1])]] = m[2].trim();
}
for (const key of Object.keys(out)) if (!en.includes(key)) delete out[key];
const missing = en.filter((k) => !(k in out));
writeFileSync(target, JSON.stringify(out) + "\n");
console.log(`${code}: ${Object.keys(out).length}/${en.length} strings${missing.length ? `, missing e.g. ${JSON.stringify(missing.slice(0, 3))}` : ""}`);
