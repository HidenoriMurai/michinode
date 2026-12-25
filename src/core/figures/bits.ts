import type { FigureModel } from "./figure";

/** 8個のスイッチの重さ。画面に並べる順。 */
export const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;
export type Weight = (typeof WEIGHTS)[number];

const MAX = 255;

/** 数は「入」になっている場所の重さの合計。`pressed` は最後に押したスイッチ。 */
export type BitsState = { total: number; pressed: Weight | null };

export function isOn({ total }: BitsState, weight: Weight): boolean {
  return (total & weight) !== 0;
}

/** 「入」の重さの足し算。1個以下なら、足し算にならないので空にする。 */
export function formula(state: BitsState): string {
  const weights = WEIGHTS.filter((weight) => isOn(state, weight));
  return weights.length > 1 ? weights.join("＋") : "";
}

export const bits: FigureModel<BitsState, Weight> = {
  goal: "スイッチを押して、数が、その場所の重さの分だけ変わるのを見てください",
  initial: { total: 0, pressed: null },
  step: ({ total }, weight) => ({ total: total ^ weight, pressed: weight }),
  result: (state) => {
    const { total, pressed } = state;
    if (pressed === null) return "全部「切」なので、数は0です。";
    const before = total ^ pressed;
    if (isOn(state, pressed)) {
      const end = total === MAX ? "全部「入」で、いちばん大きい数です。" : "";
      return `${pressed}のスイッチを入れたので、数は${before}から${total}に増えました。${end}`;
    }
    const end = total === 0 ? "全部「切」に戻りました。" : "";
    return `${pressed}のスイッチを切ったので、数は${before}から${total}に減りました。${end}`;
  },
};
