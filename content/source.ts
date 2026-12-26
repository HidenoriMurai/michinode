import type { Lesson } from "../src/core/lesson";
import type { TermName } from "./terms";

/**
 * 1話の原稿。記号はファイルの名前、章と順番は outline.ts で決まる。
 * `exams` を書かない話は、基本情報だけに当てはまる。
 */
export type LessonSource = Omit<Lesson, "id" | "chapter" | "number" | "terms" | "exams"> &
  Partial<Pick<Lesson, "exams">> & {
    /** 用語の名前。説明は terms.ts に書く。 */
    terms: readonly TermName[];
  };
