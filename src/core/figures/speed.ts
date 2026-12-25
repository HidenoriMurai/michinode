import { slide } from "../figure";

const MEGABYTES = 100;
const MEGABITS = MEGABYTES * 8;
const PERCENT = 80;

const secondsAt = (speed: number) => (MEGABITS * 100) / (speed * PERCENT);
const format = (seconds: number) => `${Number(seconds.toFixed(1))}秒`;

export default slide({
  goal: `${MEGABYTES}MBのファイルを送ります。回線の速さを変えて、届くまでの秒数を見てください`,
  note: `回線のうち、実際に使える割合は${PERCENT}%として計算しています。`,
  label: "回線の速さ",
  min: 10,
  max: 100,
  by: 10,
  start: 20,
  text: (speed) => `${speed}Mbps`,
  scene: (speed) => {
    const seconds = secondsAt(speed);
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "bars",
            max: secondsAt(10),
            bars: [["届くまでの時間", seconds, format(seconds), "on"]],
          },
          {
            kind: "facts",
            facts: [
              ["送る量", `${MEGABITS}Mビット`],
              ["1秒に送れる量", `${(speed * PERCENT) / 100}Mビット`, "on"],
            ],
          },
        ],
      },
      result: `${speed}Mbpsの${PERCENT}%で、1秒に${(speed * PERCENT) / 100}Mビット送れます。${MEGABITS}Mビットを割ると、${format(seconds)}です。`,
    };
  },
});
