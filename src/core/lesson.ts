/** 見る図 */
export type Picture =
  | {
      kind: "switches";
      switches: readonly { caption: string; on: boolean }[];
      /** 「入」の重さの足し算を見せるときだけ書く。 */
      sum?: { formula: string; total: number };
    }
  | { kind: "bars"; bars: readonly { label: string; value: number; text: string }[] }
  | { kind: "steps"; steps: readonly { title: string; note: string }[] };

/** 動かす図の記号。見た目は src/app/figures に置く。 */
export type FigureId = "bits";

export type Frame = {
  /** 説明文。大事な言葉は【 】で囲む。 */
  text: string;
  figure: Picture | { kind: "movable"; id: FigureId };
};

export type Term = { name: string; description: string };

export type Chapter = { number: number; title: string };

export type Lesson = {
  /** 話の記号。学習の記録と結び付けるため、題や順番を変えても変えない。 */
  id: string;
  chapter: Chapter;
  title: string;
  frames: readonly Frame[];
  summary: string;
  terms: readonly Term[];
  /** 過去問道場で解くときの分野名 */
  field: string;
};
