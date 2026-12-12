// v1.9.0: every lesson exam goes from 5 to 10 questions. The new questions live in scripts/exams-v190/*.json
// ({ lessonId: [[question, correct, wrong1, wrong2, wrong3, check?], ...] }) and are merged into public/courses.json
// (answer index 0; the exam shuffles the options). Checks before anything is written:
//  - every lesson ends with exactly 10 questions, 4 distinct options each, no repeated question text;
//  - a question with a check ({ line: "e4 e5 ..." } or { fen }, move) is a legal position, every option is a legal
//    move there (chess.js), and Stockfish 19 (native) agrees the answer is best: within 30 cp of the engine's best
//    move, or it mates / keeps the draw when that is the point.
// Usage: node scripts/add-v190-exams.mjs [--dry]
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { Chess } from "chess.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dry = process.argv.includes("--dry");
const coursesPath = join(root, "public", "courses.json");
const data = JSON.parse(readFileSync(coursesPath, "utf8"));
const dir = join(root, "scripts", "exams-v190");
const extra = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  for (const [id, qs] of Object.entries(JSON.parse(readFileSync(join(dir, f), "utf8")))) {
    if (extra[id]) throw new Error(`${id} appears twice`);
    extra[id] = qs;
  }
}
let fails = 0;
const bad = (m) => {
  fails++;
  console.log("FAIL " + m);
};

// ------------------------------------------------------------------ Stockfish (native, from fetch-engine --native)
const exe = ["stockfish-x86_64-pc-windows-msvc.exe", "stockfish-x86_64-unknown-linux-gnu", "stockfish-aarch64-apple-darwin"].map((n) => join(root, "src-tauri", "binaries", n)).find(existsSync);
async function engine() {
  if (!exe) throw new Error("no native Stockfish: run node scripts/fetch-engine.mjs --native");
  const p = spawn(exe);
  let buf = "";
  const waiters = [];
  p.stdout.on("data", (d) => {
    buf += d.toString();
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      for (const w of [...waiters]) if (w.test(line)) waiters.splice(waiters.indexOf(w), 1) && w.done(line);
    }
  });
  const send = (s) => p.stdin.write(s + "\n");
  const until = (re, onLine) =>
    new Promise((done) => {
      const w = { test: (l) => (onLine?.(l), re.test(l)), done };
      waiters.push(w);
    });
  send("uci");
  await until(/^uciok/);
  send("setoption name Threads value 4");
  send("isready");
  await until(/^readyok/);
  /** score (cp from the side to move, mate = +-100000) of a position, optionally restricted to one move */
  const score = async (fen, move, depth = 20) => {
    send("ucinewgame");
    send(`position fen ${fen}`);
    let last = null;
    const done = until(/^bestmove/, (l) => {
      const m = l.match(/ score (cp|mate) (-?\d+)/);
      if (m && / multipv 1 | depth /.test(l)) last = m[1] === "cp" ? Number(m[2]) : Math.sign(Number(m[2])) * (100000 - Math.abs(Number(m[2])));
    });
    send(`go depth ${depth}${move ? " searchmoves " + move : ""}`);
    const best = (await done).split(" ")[1];
    return { score: last, best };
  };
  return { score, quit: () => (send("quit"), p.kill()) };
}

const uciOf = (c, san) => {
  const m = c.move(san);
  c.undo();
  return m.from + m.to + (m.promotion ?? "");
};

let sf = null;
for (const course of data.courses) {
  for (const lesson of course.lessons) {
    const add = extra[lesson.id] ?? [];
    const total = lesson.exam.length + add.length;
    if (total !== 10) bad(`${lesson.id}: ${lesson.exam.length} + ${add.length} = ${total} questions (need 10)`);
    const seen = new Set(lesson.exam.map((q) => q.q.trim().toLowerCase()));
    for (const row of add) {
      const [q, ...rest] = row;
      const check = typeof rest[rest.length - 1] === "object" ? rest.pop() : null;
      const options = rest;
      if (options.length !== 4 || new Set(options.map((o) => o.toLowerCase())).size !== 4) bad(`${lesson.id}: "${q}" needs 4 distinct options`);
      if (seen.has(q.trim().toLowerCase())) bad(`${lesson.id}: repeated question "${q}"`);
      seen.add(q.trim().toLowerCase());
      if (check) {
        let c;
        try {
          c = check.fen ? new Chess(check.fen) : new Chess();
          if (check.line) for (const s of check.line.split(/\s+/)) c.move(s);
        } catch (e) {
          bad(`${lesson.id}: "${q}" line/position is not legal (${e.message})`);
          continue;
        }
        const legal = options.map((o) => {
          try {
            return uciOf(c, o);
          } catch {
            return null;
          }
        });
        if (legal.some((x) => !x)) bad(`${lesson.id}: "${q}" option(s) not legal: ${options.filter((_, i) => !legal[i]).join(", ")}`);
        if (options[0] !== check.move) bad(`${lesson.id}: "${q}" the checked move must be the first (correct) option`);
        sf ??= await engine();
        const fen = c.fen();
        const best = await sf.score(fen);
        const ans = await sf.score(fen, legal[0]);
        const others = [];
        for (const u of legal.slice(1)) if (u) others.push((await sf.score(fen, u, 16)).score);
        const okBest = ans.score >= best.score - 30 || (best.score >= 99000 && ans.score >= 99000);
        const okOthers = others.every((s) => s < ans.score - 50);
        const line = `${lesson.id}: ${check.move} = ${ans.score} cp, engine best ${best.best} = ${best.score}, other options ${others.join(" / ")}`;
        if (okBest && okOthers) console.log("PASS " + line);
        else bad(line + (okBest ? " (another option is as good)" : " (not the best move)"));
      }
    }
    if (!dry && total === 10) lesson.exam = [...lesson.exam, ...add.map((r) => ({ q: r[0], options: r.slice(1, 5), answer: 0 }))];
  }
}
for (const id of Object.keys(extra)) if (!data.courses.some((c) => c.lessons.some((l) => l.id === id))) bad(`unknown lesson ${id}`);
sf?.quit();
const n = data.courses.reduce((a, c) => a + c.lessons.reduce((b, l) => b + l.exam.length, 0), 0);
if (fails) {
  console.log(`${fails} problem(s); nothing written`);
  process.exit(1);
}
if (!dry) writeFileSync(coursesPath, JSON.stringify(data));
console.log(`${dry ? "dry run: " : ""}${n} exam questions in ${data.courses.reduce((a, c) => a + c.lessons.length, 0)} lessons`);
