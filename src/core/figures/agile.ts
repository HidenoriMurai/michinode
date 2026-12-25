import { slide } from "../figure";

const WEEKS = 24;
/** 選べる間隔。どれも24週を割り切れる */
const INTERVALS = [1, 2, 4, 6, 12, 24] as const;

const intervalAt = (index: number) => INTERVALS[index - 1] ?? WEEKS;

export default slide({
  goal: "見せる間隔を変えて、思い違いに気づくまでに作ってしまう、むだの量を見てください",
  note: "最初の話し合いで思い違いがあり、初めて見せたときに気づいた、とした例です。",
  label: "見せる間隔",
  min: 1,
  max: INTERVALS.length,
  start: INTERVALS.length,
  text: (index) => `${intervalAt(index)}週間ごと`,
  scene: (index) => {
    const interval = intervalAt(index);
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "timeline",
            length: WEEKS,
            rows: [
              {
                label: `${WEEKS}週間の仕事`,
                bars: [
                  [0, interval, interval > 3 ? "むだ" : "", "gone"],
                  ...(interval < WEEKS
                    ? [[interval, WEEKS - interval, "ほしいものを作れる", "on"] as const]
                    : []),
                ],
              },
            ],
            legend: [
              ["気づくまでに作った分", "gone"],
              ["気づいた後", "on"],
            ],
          },
          {
            kind: "facts",
            facts: [
              ["むだになる", `${interval}週間分`, "on"],
              ["見せる回数", `${WEEKS / interval}回`],
            ],
          },
        ],
      },
      result:
        interval === WEEKS
          ? `完成してから初めて見せるので、${WEEKS}週間分が作り直しです。`
          : `${interval}週間で気づけたので、やり直しは${interval}週間分で済みます。残りの${WEEKS - interval}週間は、ほしいものを作れます。`,
    };
  },
});
