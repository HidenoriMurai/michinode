import type { FigureModel } from "../figure";

/** 8個のスイッチの重さ。画面に並べる順。 */
const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;
type Weight = (typeof WEIGHTS)[number];

const MAX = 255;

/** 数は「入」になっている場所の重さの合計。`pressed` は最後に押したスイッチ。 */
type BitsState = { total: number; pressed: Weight | null };

function resultOf({ total, pressed }: BitsState): string {
  if (pressed === null) return "全部「切」なので、数は0です。";
  const before = total ^ pressed;
  if (total & pressed) {
    const end = total === MAX ? "全部「入」で、いちばん大きい数です。" : "";
    return `${pressed}のスイッチを入れたので、数は${before}から${total}に増えました。${end}`;
  }
  const end = total === 0 ? "全部「切」に戻りました。" : "";
  return `${pressed}のスイッチを切ったので、数は${before}から${total}に減りました。${end}`;
}

const bit: FigureModel<BitsState> = {
  goal: "スイッチを押して、数が、その場所の重さの分だけ変わるのを見てください",
  initial: { total: 0, pressed: null },
  view: (state) => {
    const weights = WEIGHTS.filter((weight) => state.total & weight);
    return {
      // 「入」が1個以下なら、足し算にならないので、数だけを見せる。
      picture: {
        kind: "sum",
        formula: weights.length > 1 ? weights.join("＋") : "",
        total: state.total,
      },
      result: resultOf(state),
      controls: [
        {
          kind: "switches",
          switches: WEIGHTS.map((weight) => ({
            label: `${weight}のスイッチ`,
            caption: String(weight),
            on: (state.total & weight) !== 0,
            recent: weight === state.pressed,
            to: { total: state.total ^ weight, pressed: weight },
          })),
        },
      ],
    };
  },
};

export default bit;
