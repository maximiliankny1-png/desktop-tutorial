// v1.9.1 Part E: placement by skill level never starts a player in the middle of a course. The player's level is a
// point on the list of lessons (all courses in order); if it falls inside a course, they start at the beginning of
// that course (round down). Only whole courses before it count as skipped.
// Pure (no stores), so the Node tests import it.

export interface CourseSize {
  id: string;
  lessons: number;
}

/** the course to start at, and the courses skipped, for a level `levelLessons` lessons into the list */
export function placementStart(courses: CourseSize[], levelLessons: number): { course: string; skipped: string[] } {
  if (!courses.length) return { course: "", skipped: [] };
  let at = 0;
  for (let i = 0; i < courses.length; i++) {
    const end = at + courses[i].lessons;
    // the level is inside this course (or exactly at its start): start here, from lesson 1
    if (levelLessons < end) return { course: courses[i].id, skipped: courses.slice(0, i).map((c) => c.id) };
    at = end;
  }
  // past the end: the last course, from its start
  const last = courses.length - 1;
  return { course: courses[last].id, skipped: courses.slice(0, last).map((c) => c.id) };
}

/**
 * The skill answer as a point on the lesson list: every lesson of a course whose level (COURSE_SKILL) is below the
 * player's skill counts, stopping at the first course that isn't below it, so a lower course that comes later in the
 * list never makes the player jump past a course at their level.
 */
export function levelLessonsFor(courses: CourseSize[], courseSkill: Record<string, number>, skill: number | undefined): number {
  if (skill == null) return 0;
  let n = 0;
  for (const c of courses) {
    if ((courseSkill[c.id] ?? 0) < skill) n += c.lessons;
    else break;
  }
  return n;
}
