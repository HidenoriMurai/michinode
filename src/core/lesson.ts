import type { Picture } from "./picture";

/** 話が当てはまる試験。画面のタグになる。試験を増やすときは、ここに1つ足す。 */
export const EXAMS = { fe: "基本情報", sc: "支援士" } as const;
export type Exam = keyof typeof EXAMS;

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
  /** 当てはまる試験。決め方は docs/design/content-coverage.md の「話に付けるタグ」 */
  exams: readonly Exam[];
  frames: readonly Frame[];
  summary: string;
  terms: readonly Term[];
  /** 過去問道場で解くときの分野名 */
  field: string;
};

export type Chapter = { number: number; title: string; lessons: readonly Lesson[] };
