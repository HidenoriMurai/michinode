import type { Chapter, Lesson } from "../src/core/lesson";
import { LESSON_SOURCES } from "./lessons";
import { type LessonId, OUTLINE } from "./outline";
import { TERMS } from "./terms";

function lessonOf(id: LessonId, chapter: number, number: number): Lesson {
  const { terms, ...source } = LESSON_SOURCES[id];
  return {
    exams: ["fe"],
    ...source,
    id,
    chapter,
    number,
    terms: terms.map((name) => ({ name, description: TERMS[name] })),
  };
}

/** 全部の章。目次の順に並べる。 */
export const CHAPTERS: readonly Chapter[] = OUTLINE.map(({ title, lessons }, index) => ({
  number: index + 1,
  title,
  lessons: lessons.map((id, place) => lessonOf(id, index + 1, place + 1)),
}));

/** 全部の話。目次の順に並べる。 */
export const LESSONS: readonly Lesson[] = CHAPTERS.flatMap(({ lessons }) => lessons);
