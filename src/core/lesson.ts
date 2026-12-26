import type { Picture } from "./picture";

/** 支援士など、深く問われる試験。試験を増やすときは、ここに1つ足す。 */
const FOCUS_EXAMS = { sc: "支援士" } as const;
export type FocusExam = keyof typeof FOCUS_EXAMS;
/** 深く問われる試験がない、共通の話の試験 */
const BASE_EXAM = "基本情報";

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

/** 画面に出す試験名。「支援士」だけだと基本情報では不要な話に見えるため、「の重点」を付ける。 */
export function examNameOf({ focus }: Pick<Lesson, "focus">): string {
  return focus.map((exam) => `${FOCUS_EXAMS[exam]}の重点`).join("・") || BASE_EXAM;
}

/** 過去問道場で開く、試験と分野。過去問道場は、試験ごとにサイトが分かれている。 */
export function practiceOf({ focus, field }: Pick<Lesson, "focus" | "field">): string {
  const exams = focus.length > 0 ? focus.map((exam) => FOCUS_EXAMS[exam]) : [BASE_EXAM];
  return [...exams, field].join("・");
}

export type Chapter = { number: number; title: string; lessons: readonly Lesson[] };
