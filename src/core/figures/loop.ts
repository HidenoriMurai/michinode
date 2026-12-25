import { type TraceStep, trace } from "../figure";
import type { Cell, Picture } from "../picture";

const DATA = [3, 9, 4, 9] as const;
const numberAt = (place: number) => DATA[place - 1] ?? 0;

function boxes(best: number | null, looking: number | null): Picture {
  return {
    kind: "cells",
    rows: [
      {
        label: "data",
        cells: DATA.map((value, index): Cell => {
          const place = index + 1;
          const mark = place === best ? "1位" : place === looking ? "i" : `${place}番`;
          return [String(value), place === best || place === looking ? "on" : undefined, mark];
        }),
      },
    ],
  };
}

function* run(): Generator<TraceStep> {
  let best = 1;
  yield {
    line: 2,
    facts: [["pos", "1", "on"]],
    picture: boxes(best, null),
    result: "まず、1番を今のところの1位にします。",
  };
  for (let i = 2; i <= DATA.length; i += 1) {
    const [value, top] = [numberAt(i), numberAt(best)];
    yield {
      line: 3,
      facts: [
        ["pos", String(best)],
        ["i", String(i), "on"],
      ],
      picture: boxes(best, i),
      result: `iが${i}になりました。これから${i}番を見ます。`,
    };
    const wins = value > top;
    yield {
      line: 4,
      facts: [
        ["pos", String(best)],
        ["i", String(i)],
      ],
      picture: boxes(best, i),
      result: wins
        ? `${i}番の${value}は、1位の${top}より大きい数です。`
        : value === top
          ? `${i}番の${value}は、1位の${top}と同じです。「＞」には当てはまらないので、1位は替わりません。`
          : `${i}番の${value}は、1位の${top}より小さいので、1位は替わりません。`,
    };
    if (wins) {
      best = i;
      yield {
        line: 5,
        facts: [
          ["pos", String(best), "on"],
          ["i", String(i)],
        ],
        picture: boxes(best, null),
        result: `posを${i}に変えました。今のところの1位は、${i}番の${value}です。`,
      };
    }
  }
  yield {
    line: 8,
    facts: [["戻り値", String(best), "on"]],
    picture: boxes(best, null),
    result: `最後の${DATA.length}番まで見終わりました。答えは${best}番です。`,
  };
}

export default trace({
  goal: "1行ずつ動かして、1位の場所posが替わるときと、替わらないときを見比べてください",
  lines: [
    "○整数型: maxPos(整数型の配列: data)",
    "　整数型: pos ← 1",
    "　for (i を 2 から dataの要素数 まで 1 ずつ増やす)",
    "　　if (data[i] ＞ data[pos])",
    "　　　pos ← i",
    "　　endif",
    "　endfor",
    "　return pos",
  ],
  start: {
    facts: [["pos", "なし"]],
    picture: boxes(null, null),
    result: "4つの数から、いちばん大きいものの場所を探します。",
  },
  run: run(),
});
