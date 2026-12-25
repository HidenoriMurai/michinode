/**
 * 図の中の1か所の見せ方。
 * on：動いた所、大事な所。off：いまは関係ない所。gone：なくなった所、届かなかった所。
 */
export type Tone = "on" | "off" | "gone";

/** 名前と値。変わった値には on を付ける。 */
export type Fact = readonly [name: string, value: string, tone?: Tone | undefined];

/** 1マス。`caption` は番号など、マスの上に出すもの。 */
export type Cell = readonly [text: string, tone?: Tone | undefined, caption?: string];

/**
 * だれから、だれへ、何を送るか。同じ人なら、その人が自分ですること。
 * lost：途中でなくなる。wait：来るはずのものが来ない。new：変わった所。
 */
export type Say = readonly [
  from: number,
  to: number,
  text: string,
  how?: "lost" | "wait" | "new" | undefined,
];

export type GraphNode = {
  id: string;
  /** 場所。左上が0、右下が100 */
  at: readonly [x: number, y: number];
  text: string;
  note?: string | undefined;
  tone?: Tone | undefined;
};

export type GraphLink = {
  from: string;
  to: string;
  text?: string;
  tone?: Tone | undefined;
  arrow?: boolean;
};

export type ChartLine = {
  name: string;
  points: readonly (readonly [x: number, y: number])[];
  tone?: Tone | undefined;
};

export type ChartAxis = { name: string; min: number; max: number };

/** 足し算と、その答え。`formula` が空なら、数だけを見せる。 */
export type Sum = { formula: string; total: number };

/** 図の絵。見る図と動かす図で、同じものを使う。 */
export type Picture =
  /** スイッチの並び。`sum` は「入」の重さの足し算を見せるときだけ書く。 */
  | {
      kind: "switches";
      switches: readonly (readonly [caption: string, on: boolean])[];
      sum?: Sum;
    }
  | ({ kind: "sum" } & Sum)
  /** 量の大小 */
  | {
      kind: "bars";
      bars: readonly (readonly [
        label: string,
        value: number,
        text: string,
        tone?: Tone | undefined,
      ])[];
      /** 棒がいっぱいに伸びる値。書かなければ、いちばん大きい値にする。 */
      max?: number;
    }
  /** 決まった順番で進むもの */
  | {
      kind: "steps";
      steps: readonly (readonly [title: string, note?: string | undefined])[];
      now?: number | undefined;
      /** 最後から最初へ戻って、くり返す */
      loops?: boolean;
    }
  /** 2〜4個の違いを並べる */
  | {
      kind: "cards";
      cards: readonly (readonly [title: string, note: string, tone?: Tone | undefined])[];
    }
  /** 2〜4者の間で、順番に送られるもの */
  | {
      kind: "talk";
      who: readonly string[];
      says: readonly Say[];
      /** この番号からこの番号の手前までを目立たせる。 */
      now?: readonly [from: number, to: number];
    }
  | {
      kind: "table";
      caption?: string;
      head: readonly string[];
      rows: readonly (readonly string[])[];
      /** 目立たせる行と、うすくする行 */
      on?: readonly number[];
      off?: readonly number[];
    }
  /** 外側から順に入れ子になるもの。`shut` から内側は、まだ開けていない。 */
  | {
      kind: "nest";
      layers: readonly (readonly [text: string, tag?: string])[];
      shut?: number;
    }
  /** 1つの値や記号を、そのまま大きく見せる */
  | { kind: "big"; text: string; note?: string | undefined }
  /** マスの並び */
  | { kind: "cells"; rows: readonly { label?: string; cells: readonly Cell[] }[] }
  /** 名前と値の組 */
  | { kind: "facts"; facts: readonly Fact[] }
  /** プログラムと、いま動いた行、箱の中身 */
  | { kind: "program"; lines: readonly string[]; now?: number | undefined; facts?: readonly Fact[] }
  /** 点と線 */
  | {
      kind: "graph";
      label: string;
      nodes: readonly GraphNode[];
      links: readonly GraphLink[];
      /** 高さ（px） */
      height: number;
    }
  | {
      kind: "chart";
      label: string;
      x: ChartAxis;
      y: ChartAxis;
      lines: readonly ChartLine[];
      dots?: readonly (readonly [x: number, y: number, tone?: Tone | undefined])[];
    }
  /** 点で描いた絵。0が白、1が黒 */
  | { kind: "pixels"; label: string; columns: number; pixels: readonly number[] }
  /** 件数を、小さな四角の数で見せる */
  | {
      kind: "tiles";
      tiles: readonly (readonly [text: string, count: number, tone?: Tone | undefined])[];
      columns: number;
    }
  /** 時間の帯 */
  | {
      kind: "timeline";
      length: number;
      rows: readonly {
        label: string;
        bars: readonly (readonly [
          start: number,
          length: number,
          text?: string,
          tone?: Tone | undefined,
        ])[];
      }[];
      legend?: readonly (readonly [text: string, tone?: Tone | undefined])[];
    }
  /** 作り物の画面 */
  | {
      kind: "screen";
      title: string;
      lines: readonly (readonly [text: string, tone?: Tone | undefined])[];
    }
  /** 左右に並べて比べる */
  | {
      kind: "side";
      sides: readonly { title: string; note?: string | undefined; picture: Picture }[];
    }
  /** 上下に並べる */
  | { kind: "stack"; pictures: readonly Picture[] };
