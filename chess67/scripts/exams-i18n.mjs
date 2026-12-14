// v1.10.1: lesson exam questions in the 40 interface languages.
//
// Source: the English questions in public/courses.json (121 lessons x 10 questions, 4 options each).
// Work files: scripts/exams-i18n/source/chunk-N.json (English, what the translators get) and
//             scripts/exams-i18n/out/<code>/chunk-N.json (translations, same shape).
// Output:     public/locales/exams/<code>.json = { "<lessonId>": [ { "q": "...", "options": [...] } x10 ] }
//             Loaded lazily by lib/courses.ts with the chosen language; English is the fallback.
//
// Commands:
//   node scripts/exams-i18n.mjs split              write the English chunks (source/)
//   node scripts/exams-i18n.mjs assemble <code>    validate out/<code>/ and write public/locales/exams/<code>.json
//   node scripts/exams-i18n.mjs check              check every language file present (npm test)
//
// Checks (assemble and check): every lesson present with exactly 10 questions and the same option count as English,
// no empty strings, the same {placeholders} and chess notation (Nf3, O-O, e4, Qxd7+, ...) as the English text.
// The answer index is never stored in the translation: it stays the one in public/courses.json, so it cannot change.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const coursesPath = join(root, "public", "courses.json");
const srcDir = join(root, "scripts", "exams-i18n", "source");
const outDir = join(root, "scripts", "exams-i18n", "out");
const localeDir = join(root, "public", "locales", "exams");
const CHUNKS = [
  [0, 4],
  [4, 7],
  [7, 10],
  [10, 13],
  [13, 16],
  [16, 19],
  [19, 23],
  [23, 27],
];

const courses = JSON.parse(readFileSync(coursesPath, "utf8")).courses;
const codes = [...new Set(readFileSync(join(root, "src", "lib", "i18n.ts"), "utf8").match(/code: "([^"]+)"/g).map((s) => s.slice(7, -1)))].filter((c) => c !== "en");

const lessonsOf = (cs) => cs.flatMap((c) => c.lessons.map((l) => ({ id: l.id, questions: l.exam.map((e) => ({ q: e.q, options: e.options })) })));

function split() {
  mkdirSync(srcDir, { recursive: true });
  CHUNKS.forEach(([a, b], i) => {
    const cs = courses.slice(a, b);
    const data = { chunk: i + 1, courses: cs.map((c) => ({ id: c.id, title: c.title })), lessons: lessonsOf(cs) };
    writeFileSync(join(srcDir, `chunk-${i + 1}.json`), JSON.stringify(data, null, 1) + "\n");
  });
  console.log(`wrote ${CHUNKS.length} chunks to ${srcDir}`);
}

// the English expected shape, per lesson id
const english = new Map(lessonsOf(courses).map((l) => [l.id, l]));

// notation tokens that must survive translation unchanged
const NOTATION = /\b(?:[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?[+#]?|O-O-O|O-O|[a-h][1-8])\b/g;
const PLACEHOLDER = /\{[^{}]*\}/g;

function problems(lessons) {
  const out = [];
  const byId = new Map(lessons.map((l) => [l.id, l]));
  for (const [id, en] of english) {
    const tr = byId.get(id);
    if (!tr) {
      out.push(`${id}: missing lesson`);
      continue;
    }
    if (tr.questions.length !== en.questions.length) {
      out.push(`${id}: ${tr.questions.length} questions, expected ${en.questions.length}`);
      continue;
    }
    en.questions.forEach((eq, i) => {
      const tq = tr.questions[i];
      if (!tq || typeof tq.q !== "string" || !tq.q.trim()) return out.push(`${id} q${i + 1}: empty question`);
      if (!Array.isArray(tq.options) || tq.options.length !== eq.options.length) return out.push(`${id} q${i + 1}: option count`);
      const all = [tq.q, ...tq.options];
      if (tq.options.some((o) => typeof o !== "string" || !o.trim())) out.push(`${id} q${i + 1}: empty option`);
      const enAll = [eq.q, ...eq.options];
      enAll.forEach((s, k) => {
        const t = all[k] ?? "";
        const ph = (s.match(PLACEHOLDER) || []).join("|");
        const tph = (t.match(PLACEHOLDER) || []).join("|");
        if (ph !== tph) out.push(`${id} q${i + 1} #${k}: placeholders "${ph}" vs "${tph}"`);
        const nt = (s.match(NOTATION) || []).join(" ");
        const tnt = (t.match(NOTATION) || []).join(" ");
        if (nt !== tnt) out.push(`${id} q${i + 1} #${k}: notation "${nt}" vs "${tnt}"`);
      });
    });
  }
  return out;
}

function assemble(code) {
  const dir = join(outDir, code);
  const lessons = [];
  for (let i = 1; i <= CHUNKS.length; i++) {
    const f = join(dir, `chunk-${i}.json`);
    if (!existsSync(f)) throw new Error(`${code}: missing ${f}`);
    lessons.push(...JSON.parse(readFileSync(f, "utf8")).lessons);
  }
  const bad = problems(lessons);
  if (bad.length) throw new Error(`${code}: ${bad.length} problems\n  ` + bad.slice(0, 40).join("\n  "));
  const map = {};
  for (const l of lessons) map[l.id] = l.questions.map((q) => ({ q: q.q, options: q.options }));
  mkdirSync(localeDir, { recursive: true });
  writeFileSync(join(localeDir, `${code}.json`), JSON.stringify(map) + "\n");
  console.log(`${code}: ${lessons.length} lessons, ${lessons.length * 10} questions written`);
}

function check() {
  const missing = [];
  let bad = [];
  for (const code of codes) {
    const f = join(localeDir, `${code}.json`);
    if (!existsSync(f)) {
      missing.push(code);
      continue;
    }
    const map = JSON.parse(readFileSync(f, "utf8"));
    const lessons = Object.entries(map).map(([id, questions]) => ({ id, questions }));
    for (const p of problems(lessons)) bad.push(`${code} ${p}`);
  }
  if (bad.length) {
    console.log(bad.slice(0, 60).join("\n"));
    throw new Error(`exam translations: ${bad.length} problems`);
  }
  console.log(`exam translations ok (${codes.length - missing.length}/${codes.length} languages${missing.length ? `; not yet: ${missing.join(" ")}` : ""})`);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === "split") split();
else if (cmd === "assemble") assemble(arg);
else if (cmd === "check") check();
else {
  console.log("usage: node scripts/exams-i18n.mjs split | assemble <code> | check");
  process.exit(cmd ? 1 : 0);
}
