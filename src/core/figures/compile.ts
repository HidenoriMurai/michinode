import { walk } from "../figure";

const SOURCE = "合計 ← 単価 × 3 ＋ 100";

export default walk({
  goal: "1つの文が、言葉に分けられ、組み立てられ、機械の命令になるまでを追ってください",
  note: "命令は、分かりやすい言葉に直したものです。",
  start: {
    picture: { kind: "big", text: SOURCE, note: "人が書いた文" },
    result: "まだ、ただの文字の並びです。機械には、どこが区切りか分かりません。",
  },
  steps: [
    {
      next: "言葉に分ける",
      picture: {
        kind: "cells",
        rows: [
          {
            label: "字句解析",
            cells: ["合計", "←", "単価", "×", "3", "＋", "100"].map((word) => [word, "on"]),
          },
        ],
      },
      result: "文字の並びが、7つの言葉に分かれました。",
    },
    {
      next: "計算の形に組み立てる",
      picture: {
        kind: "graph",
        label: "計算の順番を表す木",
        height: 210,
        nodes: [
          { id: "←", at: [38, 10], text: "←" },
          { id: "合計", at: [14, 40], text: "合計" },
          { id: "＋", at: [62, 40], text: "＋", tone: "on" },
          { id: "×", at: [40, 66], text: "×", tone: "on" },
          { id: "100", at: [86, 66], text: "100" },
          { id: "単価", at: [20, 92], text: "単価" },
          { id: "3", at: [58, 92], text: "3" },
        ],
        links: [
          { from: "←", to: "合計" },
          { from: "←", to: "＋" },
          { from: "＋", to: "×" },
          { from: "＋", to: "100" },
          { from: "×", to: "単価" },
          { from: "×", to: "3" },
        ],
      },
      result: "かけ算が下、足し算が上の木になりました。下にあるものから先に計算します。",
    },
    {
      next: "計算する順に並べる",
      picture: {
        kind: "cells",
        rows: [
          {
            label: "逆ポーランド表記法",
            cells: [["単価"], ["3"], ["×", "on"], ["100"], ["＋", "on"]],
          },
        ],
      },
      result: "木を下からたどって並べました。左から読むだけで、計算の順番になります。",
    },
    {
      next: "機械の命令に直す",
      picture: {
        kind: "program",
        lines: ["単価を読む", "3をかける", "100を足す", "合計にしまう"],
      },
      result: "4つの命令になりました。CPUは、これを上から1つずつ実行します。",
    },
  ],
});
