// Checks the interface translations (part of `npm test`):
//  - src/locales/en.json matches the t("...") / tx("...") calls in the code (run i18n-extract.mjs after changes)
//  - every public/locales/<code>.json has exactly the English keys, the same {placeholders}, and plural forms
//    in valid ICU syntax that include "other"
//  - no hard-coded UI strings in src/pages and src/components (i18n-scan.mjs)
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { extractKeys } from "./i18n-extract.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;
const fail = (m) => {
  console.log("FAIL " + m);
  failed++;
};

const en = Object.keys(JSON.parse(readFileSync(join(root, "src", "locales", "en.json"), "utf8")));
const code = extractKeys();
const missingInEn = code.filter((k) => !en.includes(k));
const staleInEn = en.filter((k) => !code.includes(k));
if (missingInEn.length || staleInEn.length)
  fail(`src/locales/en.json is out of date (${missingInEn.length} new, ${staleInEn.length} unused): run node scripts/i18n-extract.mjs`);

/** placeholder names used in an ICU message ({name} and {name, plural, ...}), and whether it parses */
function analyse(s) {
  const names = new Set();
  let ok = true;
  const walk = (str) => {
    let i = 0;
    while (i < str.length) {
      const open = str.indexOf("{", i);
      if (open < 0) break;
      let depth = 0;
      let j = open;
      for (; j < str.length; j++) {
        if (str[j] === "{") depth++;
        else if (str[j] === "}" && --depth === 0) break;
      }
      if (j >= str.length) {
        ok = false;
        return;
      }
      const body = str.slice(open + 1, j);
      const comma = body.indexOf(",");
      if (comma < 0) names.add(body.trim());
      else {
        names.add(body.slice(0, comma).trim());
        const rest = body.slice(comma + 1);
        const kind = rest.slice(0, rest.indexOf(",")).trim();
        if (kind !== "plural") ok = false;
        const opts = rest.slice(rest.indexOf(",") + 1);
        if (!/(^|\s)other\s*\{/.test(opts)) ok = false;
        const re = /\s*(=\d+|zero|one|two|few|many|other)\s*\{/g;
        let m;
        let seen = 0;
        while ((m = re.exec(opts))) {
          let d = 1;
          let k = re.lastIndex;
          for (; k < opts.length && d; k++) {
            if (opts[k] === "{") d++;
            else if (opts[k] === "}") d--;
          }
          walk(opts.slice(re.lastIndex, k - 1));
          re.lastIndex = k;
          seen++;
        }
        if (!seen) ok = false;
      }
      i = j + 1;
    }
  };
  walk(s);
  return { names: [...names].sort().join(","), ok };
}

const dir = join(root, "public", "locales");
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
for (const f of files) {
  const loc = JSON.parse(readFileSync(join(dir, f), "utf8"));
  const keys = Object.keys(loc);
  const missing = en.filter((k) => !(k in loc) || typeof loc[k] !== "string" || !loc[k].trim());
  const extra = keys.filter((k) => !en.includes(k));
  if (missing.length) fail(`${f}: ${missing.length} missing, e.g. ${JSON.stringify(missing[0])}`);
  if (extra.length) fail(`${f}: ${extra.length} unknown keys, e.g. ${JSON.stringify(extra[0])}`);
  let bad = 0;
  for (const k of en) {
    if (!(k in loc)) continue;
    const a = analyse(k);
    const b = analyse(loc[k]);
    if (!b.ok || a.names !== b.names) {
      if (bad++ < 3) fail(`${f}: placeholders differ for ${JSON.stringify(k)} -> ${JSON.stringify(loc[k])}`);
    }
  }
  if (bad > 3) fail(`${f}: ${bad} strings with wrong placeholders in total`);
}
console.log(`i18n-check: ${en.length} UI strings, ${files.length} translations`);

try {
  execFileSync(process.execPath, [join(root, "scripts", "i18n-scan.mjs")], { stdio: "pipe" });
} catch (e) {
  fail("hard-coded UI strings found:\n" + String(e.stdout));
}
console.log(failed ? `${failed} i18n check(s) FAILED` : "All i18n checks passed");
process.exit(failed ? 1 : 0);
