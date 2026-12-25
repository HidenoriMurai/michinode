import { LESSONS } from "../../../content";

/** 学習画面の開き方。アドレスには出さず、ブラウザの履歴に持たせる。 */
export type LessonVisit = {
  /** アプリの中から開いた。閉じると、開く前の画面に戻る */
  entered?: true;
  /** 前の話を見直しているときの、元の話 */
  origin?: string;
  /** 見直しから元の話に戻ってきた。読み終えた話でも、読んでいたコマを開く */
  returned?: true;
};

export const lessonPath = (id: string) => `/lessons/${id}`;

const orderOf = (id: string) => LESSONS.findIndex((lesson) => lesson.id === id);

/**
 * 学習画面の中で、`from` から `to` の話へ移るときの開き方。
 * 前の話へ移ったら、元の話を覚える。元の話か、それより先へ移ったら、忘れる。
 */
export function visitFrom(from: string, to: string, visit: LessonVisit): LessonVisit {
  const origin = visit.origin ?? from;
  const entered: LessonVisit = visit.entered ? { entered: true } : {};
  if (orderOf(to) < orderOf(origin)) return { ...entered, origin };
  return to === origin ? { ...entered, returned: true } : entered;
}
