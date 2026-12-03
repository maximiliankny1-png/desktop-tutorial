// Collects every UI string (the first argument of t("...") and tx("...") in src/) into src/locales/en.json.
// The English text is the key; translations live in public/locales/<code>.json (checked by i18n-check.mjs).
import ts from "typescript";
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export function extractKeys() {
  const keys = new Set();
  const walk = (d) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(f) && !f.endsWith(".d.ts")) {
        const sf = ts.createSourceFile(p, readFileSync(p, "utf8"), ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
        const visit = (n) => {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && (n.expression.text === "t" || n.expression.text === "tx")) {
            const a = n.arguments[0];
            if (a && (ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a))) keys.add(a.text);
          }
          ts.forEachChild(n, visit);
        };
        visit(sf);
      }
    }
  };
  walk(join(root, "src"));
  return [...keys].sort((a, b) => a.localeCompare(b, "en"));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const keys = extractKeys();
  mkdirSync(join(root, "src", "locales"), { recursive: true });
  writeFileSync(join(root, "src", "locales", "en.json"), JSON.stringify(Object.fromEntries(keys.map((k) => [k, k])), null, 1) + "\n");
  console.log(`i18n-extract: ${keys.length} UI strings -> src/locales/en.json`);
}
