// Builds public/courses.json from data/course-structure.json + data/lessons/*.json + data/videos.json.
// Lessons whose text (summary/keyIdea/exam) isn't written yet are skipped and reported.
// Also writes data/practice-positions.json so the positions can be checked with Stockfish.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { Chess } from "chess.js";

const structure = JSON.parse(readFileSync("data/course-structure.json", "utf8"));
const videos: Record<string, { title: string; author: string; minutes: number }> = JSON.parse(readFileSync("data/videos.json", "utf8"));

const courses: unknown[] = [];
const missing: string[] = [];
const positions: { lesson: string; fen: string; type: string; side: string; best?: string[] }[] = [];

for (const c of structure.courses) {
  const lessons: unknown[] = [];
  for (const l of c.lessons) {
    const file = `data/lessons/${l.id}.json`;
    if (!existsSync(file)) {
      missing.push(l.id);
      continue;
    }
    const text = JSON.parse(readFileSync(file, "utf8"));
    let lesson: Record<string, unknown>;
    if (l.existing) {
      lesson = { ...text, basis: text.basis ?? "transcript" };
    } else {
      const v = videos[l.video];
      if (!v) throw new Error(`no video metadata for ${l.id} (${l.video})`);
      const practice = { ...l.practice };
      if (practice.line) {
        const ch = new Chess();
        ch.loadPgn(practice.line);
        practice.fen = ch.fen();
        // (the bot moves first when it's not the user's turn)
      }
      if (practice.fen) new Chess(practice.fen); // validates
      lesson = {
        id: l.id,
        title: text.title ?? l.title,
        video: { id: l.video, title: v.title, author: v.author, minutes: v.minutes },
        summary: text.summary,
        keyIdea: text.keyIdea,
        practice,
        exam: text.exam,
        // v1.7.4: every lesson says how its text was written ("transcript" or "chapters") and, if re-checked, when
        basis: text.basis ?? "transcript",
        ...(text.checked ? { checked: text.checked } : {}),
      };
    }
    for (const q of (lesson.exam as { options: string[]; answer: number }[]) ?? []) {
      if (q.answer < 0 || q.answer >= q.options.length) throw new Error(`${l.id}: bad exam answer index`);
    }
    const pr = lesson.practice as { type: string; fen?: string; side?: string; best?: string[] };
    if (pr.fen) positions.push({ lesson: l.id, fen: pr.fen, type: pr.type, side: pr.side!, best: pr.best });
    lessons.push(lesson);
  }
  if (lessons.length) courses.push({ id: c.id, title: c.title, level: c.level, description: c.description, lessons });
}

writeFileSync(
  "public/courses.json",
  JSON.stringify({ generated: new Date().toISOString().slice(0, 10), note: "Summaries and exams written from each video's transcript; videos are embedded from YouTube, not downloaded.", courses }),
);
writeFileSync("data/practice-positions.json", JSON.stringify(positions, null, 1));
const total = (courses as { lessons: unknown[] }[]).reduce((n, c) => n + c.lessons.length, 0);
console.log(`${courses.length} courses, ${total} lessons written; ${missing.length} lessons without text yet${missing.length ? ": " + missing.join(" ") : ""}`);
