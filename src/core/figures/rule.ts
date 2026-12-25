import { slide } from "../figure";

const HOURS = 24;
const ORDERS_PER_HOUR = 20;
/** 選べる間隔。どれも1日を割り切れる時間 */
const INTERVALS = [1, 2, 3, 4, 6, 8, 12, 24] as const;

const intervalAt = (index: number) => INTERVALS[index - 1] ?? HOURS;

export default slide({
  goal: "バックアップの間隔を変えて、店が止まったときに、失う注文の数を見てください",
  note: `1時間に${ORDERS_PER_HOUR}件の注文が入り、次のバックアップの直前に止まったとした計算です。`,
  label: "バックアップの間隔",
  min: 1,
  max: INTERVALS.length,
  start: INTERVALS.length,
  text: (index) => `${intervalAt(index)}時間ごと`,
  scene: (index) => {
    const interval = intervalAt(index);
    const lost = interval * ORDERS_PER_HOUR;
    const times = HOURS / interval;
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "timeline",
            length: HOURS,
            rows: [
              {
                label: "止まるまでの24時間",
                bars: [
                  ...(interval < HOURS ? [[0, HOURS - interval, "残った", "on"] as const] : []),
                  [HOURS - interval, interval, interval > 2 ? "失った" : "", "gone"],
                ],
              },
            ],
            legend: [
              ["残った注文", "on"],
              ["失った注文", "gone"],
            ],
          },
          {
            kind: "facts",
            facts: [
              ["失う注文", `${lost}件`, "on"],
              ["1日のバックアップ", `${times}回`],
            ],
          },
        ],
      },
      result: `最後のバックアップの後に入った、${interval}時間分の${lost}件を失います。バックアップは、1日に${times}回要ります。`,
    };
  },
});
