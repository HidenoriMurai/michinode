import type { Picture } from "./picture";

/** 支援士など、深く問われる試験。試験を増やすときは、ここに1つ足す。 */
export const FOCUS_EXAMS = { sc: "支援士" } as const;
export type FocusExam = keyof typeof FOCUS_EXAMS;

/** 動かす図の、動かし方 */
export type FigureMove =
  "切り替える" | "つまみで変える" | "1歩ずつ進める" | "書き換える" | "わざと壊す" | "対策を比べる";

export type Frame = {
  /** 説明文。大事な言葉は【 】で囲む。 */
  text: string;
  /** 見る図の絵か、その話の動かす図（src/core/figures/<話の記号>.ts） */
  figure: Picture | "movable";
};

export type Term = { name: string; description: string };

export type Lesson = {
  /** 話の記号。学習の記録と結び付けるため、題や順番を変えても変えない。 */
  id: string;
  /** 章の番号 */
  chapter: number;
  /** 章の中で何話目か */
  number: number;
  title: string;
  moves: FigureMove;
  /** 深く問われる試験。共通の話は空 */
  focus: readonly FocusExam[];
  frames: readonly Frame[];
  summary: string;
  terms: readonly Term[];
  /** 過去問道場で解くときの分野名 */
  field: string;
};

export type Chapter = { number: number; title: string; lessons: readonly Lesson[] };
