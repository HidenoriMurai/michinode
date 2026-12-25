import type { FigureModel } from "../figure";
import type { Cell } from "../picture";

/** 戻せる故障の台数と、並べる中身。P は検算用の値 */
const ARRAYS = [
  { name: "RAID0（分けて書く）", spare: 0, disks: ["注文1", "注文2"] },
  { name: "RAID1（同じものを書く）", spare: 1, disks: ["注文1、2", "注文1、2"] },
  { name: "RAID5（検算を足す）", spare: 1, disks: ["注文1", "注文2", "検算"] },
] as const;

const readable = (spare: number, broken: number) => broken <= spare;

const RESULTS = [
  "どれも読めます。ここから、それぞれのディスクを1台ずつ壊していきます。",
  "RAID0は読めなくなりました。RAID1は写しから、RAID5は計算で、まだ読めます。",
  "2台目も壊れると、どれも読めなくなりました。1台目が壊れたら、急いで取り替えます。",
] as const;

const raid: FigureModel<number> = {
  goal: "「1台壊す」を押して、3つの束ね方のうち、どれが読めなくなるかを見てください",
  initial: 0,
  view: (broken) => ({
    picture: {
      kind: "cells",
      rows: ARRAYS.map(({ name, spare, disks }) => ({
        label: `${name}　${readable(spare, broken) ? "読める" : "読めない"}`,
        cells: disks.map((disk, at): Cell => (at < broken ? [disk, "gone"] : [disk, "on"])),
      })),
    },
    result: RESULTS[broken] ?? "",
    controls: [
      {
        kind: "buttons",
        buttons: [
          {
            label: broken === 0 ? "1台壊す" : "もう1台壊す",
            disabled: broken === 2,
            to: Math.min(2, broken + 1),
          },
        ],
      },
    ],
  }),
};

export default raid;
