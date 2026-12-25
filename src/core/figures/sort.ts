import { type TraceStep, trace } from "../figure";
import type { Picture } from "../picture";

const DATA = [5, 2, 4, 1] as const;

function boxes(data: readonly number[], pair: number | null): Picture {
  return {
    kind: "cells",
    rows: [
      {
        label: "data",
        cells: data.map((value, index) => [
          String(value),
          pair !== null && (index === pair || index === pair + 1) ? "on" : undefined,
          `${index + 1}番`,
        ]),
      },
    ],
  };
}

function* run(): Generator<TraceStep> {
  const data: number[] = [...DATA];
  for (let i = 1; i < data.length; i += 1) {
    const [left = 0, right = 0] = data.slice(i - 1, i + 1);
    const step = (line: number, tmp: string, result: string): TraceStep => ({
      line,
      facts: [
        ["i", String(i), line === 1 ? "on" : undefined],
        ["tmp", tmp, line === 3 ? "on" : undefined],
      ],
      picture: boxes([...data], i - 1),
      result,
    });
    yield step(1, "なし", `iが${i}になりました。${i}番と${i + 1}番を比べます。`);
    if (left <= right) {
      yield step(2, "なし", `${left}は${right}より大きくないので、入れ替えません。`);
      continue;
    }
    yield step(2, "なし", `${left}は${right}より大きいので、入れ替えます。`);
    yield step(3, String(left), `上書きで消えないように、${left}をtmpに逃がしました。`);
    data[i - 1] = right;
    yield step(4, String(left), `${i}番に${right}を入れました。${left}は、tmpにだけ残っています。`);
    data[i] = left;
    yield step(5, String(left), `${i + 1}番に、tmpの${left}を入れました。入れ替えの終わりです。`);
  }
  yield {
    line: 7,
    facts: [],
    picture: boxes([...data], null),
    result: `1周が終わり、いちばん大きい${data.at(-1)}が右端に着きました。残りの3つで、また1周します。`,
  };
}

export default trace({
  goal: "1行ずつ動かして、隣どうしが入れ替わり、大きい数が右へ運ばれるのを見てください",
  lines: [
    "for (i を 1 から dataの要素数－1 まで 1 ずつ増やす)",
    "　if (data[i] ＞ data[i＋1])",
    "　　tmp ← data[i]",
    "　　data[i] ← data[i＋1]",
    "　　data[i＋1] ← tmp",
    "　endif",
    "endfor",
  ],
  start: {
    facts: [],
    picture: boxes(DATA, null),
    result: "4つの数を、小さい順に並べ替えます。まず1周だけ動かします。",
  },
  run: run(),
});
