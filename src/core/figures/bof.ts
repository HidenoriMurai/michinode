import { slide } from "../figure";
import type { Cell } from "../picture";

const TEXT = [..."あいうえおかきくけこさし"];
const BOX = 8;
const NEXT = ["戻", "り", "先", "へ"] as const;

function resultOf(count: number, over: number): string {
  if (count < BOX) return `${count}文字は、箱に収まっています。戻り先は、そのままです。`;
  if (over === 0) return "ちょうど8文字で、箱がいっぱいになりました。まだ、戻り先は無事です。";
  if (over < NEXT.length) {
    return `${over}文字があふれて、隣の戻り先が書き換わりました。元の場所へは、もう戻れません。`;
  }
  return "戻り先が全部書き換わりました。攻撃者が選んだ文字なら、攻撃者の決めた場所へ飛んでしまいます。";
}

export default slide({
  goal: "8文字分の箱に入れる文字を増やして、あふれた分が、隣の戻り先をどう書き換えるかを見てください",
  note: "長さを確かめないプログラムの例です。",
  label: "入れる文字の数",
  min: 1,
  max: BOX + NEXT.length,
  start: 5,
  text: (count) => `${count}文字`,
  scene: (count) => {
    const over = Math.max(0, count - BOX);
    return {
      picture: {
        kind: "cells",
        rows: [
          {
            label: "文字の箱（8文字分）",
            cells: Array.from({ length: BOX }, (_, at): Cell => {
              const letter = at < count ? TEXT[at] : undefined;
              return letter ? [letter, "on"] : ["", "off"];
            }),
          },
          {
            label: over ? "戻り先（書き換えられた）" : "戻り先",
            cells: NEXT.map(
              (letter, at): Cell => (at < over ? [TEXT[BOX + at] ?? "", "gone"] : [letter]),
            ),
          },
        ],
      },
      result: resultOf(count, over),
    };
  },
});
