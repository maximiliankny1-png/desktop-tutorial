// Finds hard-coded UI text in src/pages, src/components and src/App.tsx (TypeScript parser).
//   node scripts/i18n-scan.mjs          list untranslated UI strings, exit 1 if any (part of `npm test`)
//   node scripts/i18n-scan.mjs --fix    wrap them in t("...") and add the import (the one-time v1.5 codemod)
// What counts as UI text: JSX text; the attributes title / placeholder / aria-label / alt / label / hint; string
// literals and templates in rendered positions of a JSX expression ({cond ? "A" : "B"}, {x && "C"}); object
// properties label / title / text / desc / hint / placeholder / message; toast(...) and the message of
// copyText(..., "...") / setLoadError("..."). Brand names and symbols are ignored (KEEP below). To keep a literal
// on purpose, put the comment /* i18n-ignore */ right before it.
import ts from "typescript";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIX = process.argv.includes("--fix");
const ATTRS = new Set(["title", "placeholder", "aria-label", "alt", "label", "hint"]);
const PROPS = new Set(["label", "title", "text", "desc", "hint", "placeholder", "message"]);
const CALLS = { toast: 0, setLoadError: 0, setImportError: 0, copyText: 1 };
// not translated: brand and engine names, notation, units and symbols
const KEEP = new Set(["Chess", "Chess 67", "67", "Sev", "Stockfish", "Maia", "PGN", "FEN", "XP", "Elo", "chess.com", "lichess", "lichess.org", "Stockfish 19", "UCI", "OK", "vs", "·", "½", "%"]);

const files = [join(root, "src", "App.tsx")];
for (const d of ["pages", "components"]) for (const f of readdirSync(join(root, "src", d))) if (f.endsWith(".tsx")) files.push(join(root, "src", d, f));

const isText = (s) => {
  const v = s.replace(/\s+/g, " ").trim();
  if (!/\p{L}/u.test(v) || KEEP.has(v)) return false;
  if (/^[a-z0-9_-]+$/.test(v) && !/^(or|and|to|of|by|at|in|vs)$/.test(v) && v.length < 3) return false;
  return true;
};
const decode = (s) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const ignored = (sf, node) => {
  const ranges = ts.getLeadingCommentRanges(sf.text, node.pos) ?? [];
  if (ranges.some((r) => sf.text.slice(r.pos, r.end).includes("i18n-ignore"))) return true;
  // {/* i18n-ignore */ "..."}: the comment belongs to the braces
  const p = node.parent;
  return !!p && ts.isJsxExpression(p) && sf.text.slice(p.pos, node.getStart(sf)).includes("i18n-ignore");
};
const inT = (node) => {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isCallExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === "t") return true;
    if (ts.isJsxElement(p) || ts.isJsxSelfClosingElement(p) || ts.isFunctionLike(p)) return false;
  }
  return false;
};

/** string-ish expressions that end up on screen when `expr` is rendered */
function rendered(expr, out) {
  if (!expr) return;
  if (ts.isParenthesizedExpression(expr)) return rendered(expr.expression, out);
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr) || ts.isTemplateExpression(expr)) return out.push(expr);
  if (ts.isConditionalExpression(expr)) {
    rendered(expr.whenTrue, out);
    rendered(expr.whenFalse, out);
  } else if (ts.isBinaryExpression(expr)) {
    const k = expr.operatorToken.kind;
    if (k === ts.SyntaxKind.AmpersandAmpersandToken) rendered(expr.right, out);
    else if (k === ts.SyntaxKind.BarBarToken || k === ts.SyntaxKind.QuestionQuestionToken) {
      rendered(expr.left, out);
      rendered(expr.right, out);
    }
  }
}

/** t("...") source for a literal or template (templates become placeholders {0}, {1}, ...) */
function tCall(sf, node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return `t(${JSON.stringify(node.text)})`;
  let key = node.head.text;
  const vars = [];
  node.templateSpans.forEach((sp, i) => {
    key += `{${i}}` + sp.literal.text;
    vars.push(`${i}: ${sp.expression.getText(sf)}`);
  });
  return `t(${JSON.stringify(key)}, { ${vars.join(", ")} })`;
}
const textOf = (node) => (ts.isTemplateExpression(node) ? node.head.text + node.templateSpans.map((s) => s.literal.text).join(" ") : node.text);

let total = 0;
const report = [];
for (const file of files) {
  const src = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = [];
  const add = (node, text, what) => {
    if (ignored(sf, node) || inT(node)) return;
    edits.push({ start: node.getStart(sf), end: node.getEnd(), text, what, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1 });
  };
  const addLit = (node, wrapJsx) => {
    if (!isText(textOf(node))) return;
    if (ts.isTemplateExpression(node) && !node.templateSpans.some(() => true)) return;
    add(node, wrapJsx ? `{${tCall(sf, node)}}` : tCall(sf, node), textOf(node));
  };
  // sentences: a run of JSX text and simple {values} inside one element becomes one t("... {name} ...", {...})
  const done = new Set();
  const containsJsx = (n) => {
    let found = false;
    const walk = (x) => {
      if (found) return;
      if (ts.isJsxElement(x) || ts.isJsxSelfClosingElement(x) || ts.isJsxFragment(x) || ts.isFunctionLike(x)) found = true;
      else ts.forEachChild(x, walk);
    };
    walk(n);
    return found;
  };
  const simple = (ch) => {
    if (!ts.isJsxExpression(ch) || !ch.expression) return false;
    const e = ch.expression;
    if (ts.isStringLiteral(e) && !e.text.trim()) return true; // {" "}
    const out = [];
    rendered(e, out);
    return !out.length && !containsJsx(e);
  };
  const varName = (e, used) => {
    let base = "n";
    let x = e;
    for (let guard = 0; guard < 6; guard++) {
      if (ts.isParenthesizedExpression(x) || ts.isNonNullExpression(x)) x = x.expression;
      else if (ts.isCallExpression(x)) {
        const c = x.expression;
        // Math.round(p) -> p ; x.toFixed(1) -> x ; fn(arg) -> fn
        if (ts.isPropertyAccessExpression(c) && ts.isIdentifier(c.expression) && c.expression.text === "Math" && x.arguments[0]) x = x.arguments[0];
        else if (ts.isPropertyAccessExpression(c) && /^(toFixed|toLocaleString|toLocaleDateString|toString|trim|toLowerCase|toUpperCase|join|slice)$/.test(c.name.text)) x = c.expression;
        else x = c;
      } else break;
    }
    if (ts.isIdentifier(x)) base = x.text;
    else if (ts.isPropertyAccessExpression(x)) base = x.name.text;
    else if (ts.isBinaryExpression(e) && ts.isIdentifier(e.left)) base = e.left.text;
    if (!/^[A-Za-z_]\w*$/.test(base) || base.length > 24) base = "n";
    let name = base;
    for (let i = 2; used.has(name); i++) name = base + i;
    used.add(name);
    return name;
  };
  const runs = (el) => {
    const kids = [...el.children];
    let i = 0;
    while (i < kids.length) {
      if (!(ts.isJsxText(kids[i]) || simple(kids[i]))) {
        i++;
        continue;
      }
      let j = i;
      while (j < kids.length && (ts.isJsxText(kids[j]) || simple(kids[j]))) j++;
      const run = kids.slice(i, j);
      i = j;
      const raw = (k) => sf.text.slice(k.pos, k.end);
      const hasText = run.some((k) => ts.isJsxText(k) && isText(decode(raw(k))));
      const hasExpr = run.some((k) => ts.isJsxExpression(k) && !(ts.isStringLiteral(k.expression) && !k.expression.text.trim()));
      if (!hasText || !hasExpr || run.some((k) => ignored(sf, k))) continue;
      const used = new Set();
      let key = "";
      const vars = [];
      for (const k of run) {
        if (ts.isJsxText(k)) {
          const txt = decode(raw(k));
          // JSX drops whitespace that contains a line break, keeps a plain space
          key += txt.replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ");
        } else if (ts.isStringLiteral(k.expression)) key += k.expression.text;
        else {
          const name = varName(k.expression, used);
          key += `{${name}}`;
          vars.push(name === k.expression.getText(sf) ? name : `${name}: ${k.expression.getText(sf)}`);
        }
      }
      const first = run[0];
      const last = run[run.length - 1];
      const rawFirst = ts.isJsxText(first) ? raw(first) : "";
      const rawLast = ts.isJsxText(last) ? raw(last) : "";
      const lead = rawFirst.match(/^\s*/)[0];
      const trail = run.length > 1 || rawLast ? rawLast.match(/\s*$/)[0] : "";
      const trimmed = key.trim();
      if (!trimmed) continue;
      run.forEach((k) => done.add(k));
      const start = ts.isJsxText(first) ? first.pos : first.getStart(sf);
      edits.push({
        start,
        end: last.end,
        text: `${lead}{t(${JSON.stringify(trimmed)}, { ${vars.join(", ")} })}${trail}`,
        what: trimmed,
        line: sf.getLineAndCharacterOfPosition(start).line + 1,
      });
    }
  };
  const visit = (node) => {
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) runs(node);
    if (done.has(node)) return;
    if (ts.isJsxText(node)) {
      const raw = sf.text.slice(node.pos, node.end);
      const txt = decode(raw).replace(/\s+/g, " ").trim();
      if (isText(txt) && !ignored(sf, node)) {
        const lead = raw.match(/^\s*/)[0];
        const trail = raw.match(/\s*$/)[0];
        const s = node.getStart(sf, true);
        edits.push({ start: node.pos, end: node.end, text: `${lead}{t(${JSON.stringify(txt)})}${trail}`, what: txt, line: sf.getLineAndCharacterOfPosition(s).line + 1 });
      }
    } else if (ts.isJsxAttribute(node) && ATTRS.has(node.name.getText(sf)) && node.initializer) {
      const init = node.initializer;
      if (ts.isStringLiteral(init)) addLit(init, true);
      else if (ts.isJsxExpression(init)) {
        const out = [];
        rendered(init.expression, out);
        out.forEach((n) => addLit(n, false));
      }
    } else if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent)) {
      const out = [];
      rendered(node.expression, out);
      out.forEach((n) => addLit(n, false));
    } else if (ts.isPropertyAssignment(node) && PROPS.has(node.name.getText(sf).replace(/["']/g, ""))) {
      const out = [];
      rendered(node.initializer, out);
      out.forEach((n) => addLit(n, false));
    } else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text in CALLS) {
      const arg = node.arguments[CALLS[node.expression.text]];
      const out = [];
      rendered(arg, out);
      out.forEach((n) => addLit(n, false));
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  if (!edits.length) continue;
  total += edits.length;
  for (const e of edits) report.push(`${relative(root, file)}:${e.line}  ${JSON.stringify(e.what).slice(0, 90)}`);
  if (FIX) {
    edits.sort((a, b) => b.start - a.start);
    let out = src;
    let last = Infinity;
    for (const e of edits) {
      if (e.end > last) continue; // nested (already replaced by an outer edit)
      out = out.slice(0, e.start) + e.text + out.slice(e.end);
      last = e.start;
    }
    if (!/import \{[^}]*\bt\b[^}]*\} from "[^"]*i18n\.ts"/.test(out)) {
      const rel = relative(dirname(file), join(root, "src", "lib", "i18n.ts")).replace(/\\/g, "/");
      const imp = `import { t } from "${rel.startsWith(".") ? rel : "./" + rel}";\n`;
      const lines = out.split("\n");
      let at = 0;
      for (let i = 0; i < lines.length; i++) if (/^import /.test(lines[i])) {
        at = i;
        while (!/;\s*$/.test(lines[at])) at++;
      }
      lines.splice(at + 1, 0, imp.trimEnd());
      out = lines.join("\n");
    }
    writeFileSync(file, out);
  }
}
if (FIX) console.log(`i18n-scan: wrapped ${total} UI strings in t()`);
else {
  for (const r of report) console.log(r);
  console.log(total ? `\n${total} hard-coded UI string(s): wrap them in t("...") (src/lib/i18n.ts)` : "i18n-scan: no hard-coded UI strings");
  process.exit(total ? 1 : 0);
}
