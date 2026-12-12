// v1.9.0: builds public/exams/<lang>.json (English exam text -> translation) from scripts/i18n/exams/<lang>.json,
// an array in the same order as source.json (made from public/courses.json). Missing or empty entries fall back to English.
// Usage: node scripts/i18n/exams/build.mjs   (checks every language, fails on a wrong count)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const dir = "scripts/i18n/exams";
const src = JSON.parse(readFileSync(`${dir}/source.json`, "utf8"));
let bad = 0;
for (const f of readdirSync(dir).filter((f) => /^[a-zA-Z-]+\.json$/.test(f) && f !== "source.json")) {
  const lang = f.replace(/\.json$/, "");
  const arr = JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
  if (!Array.isArray(arr) || arr.length !== src.length) {
    console.error(`FAIL ${lang}: ${arr.length} strings, want ${src.length}`);
    bad++;
    continue;
  }
  const map = {};
  let same = 0;
  src.forEach((s, i) => {
    const v = typeof arr[i] === "string" ? arr[i].trim() : "";
    if (v && v !== s) map[s] = v;
    else same++;
  });
  writeFileSync(`public/exams/${lang}.json`, JSON.stringify(map));
  console.log(`${lang}: ${Object.keys(map).length} translated, ${same} kept in English`);
}
process.exit(bad ? 1 : 0);
