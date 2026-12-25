import { walk } from "../figure";
import type { Cell, Picture } from "../picture";

const DATA = [2, 5, 8, 12, 16, 23, 38] as const;
const TARGET = 16;

type Range = { low: number; high: number };

function pictureOf({ low, high }: Range, opened: ReadonlySet<number>, now?: number): Picture {
  return {
    kind: "stack",
    pictures: [
      {
        kind: "cells",
        rows: [
          {
            label: `${TARGET}は、どの箱？`,
            cells: DATA.map((value, index): Cell => {
              const place = index + 1;
              const tone = place === now ? "on" : place < low || place > high ? "off" : undefined;
              return [opened.has(place) ? String(value) : "？", tone, `${place}番`];
            }),
          },
        ],
      },
      {
        kind: "facts",
        facts: [
          ["low", String(low)],
          ["high", String(high)],
          ["残りの候補", `${high - low + 1}個`],
        ],
      },
    ],
  };
}

function* search() {
  let [low, high] = [1, DATA.length];
  const opened = new Set<number>();
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const value = DATA[mid - 1] ?? 0;
    opened.add(mid);
    let result = `${mid}番は${value}でした。${opened.size}回で見つかりました。`;
    if (value < TARGET) {
      low = mid + 1;
      result = `${value}は${TARGET}より小さいので、${mid}番から左は候補から外れます。`;
    } else if (value > TARGET) {
      high = mid - 1;
      result = `${value}は${TARGET}より大きいので、${mid}番から右は候補から外れます。`;
    }
    yield {
      next: `真ん中の${mid}番を開ける`,
      picture: pictureOf({ low, high }, new Set(opened), mid),
      result,
    };
    if (value === TARGET) return;
  }
}

export default walk({
  goal: "真ん中の箱を開けるたびに、残りの候補が何個になるかを見てください",
  start: {
    picture: pictureOf({ low: 1, high: DATA.length }, new Set()),
    result: "7つの箱に、小さい順に数が入っています。候補は7個です。",
  },
  steps: [...search()],
});
