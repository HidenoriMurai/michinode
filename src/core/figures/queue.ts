import { slide } from "../figure";

const CAPACITY = 60;
const MIN = 6;
const MAX = 57;
const STEP = 3;

/** 窓口が1つで、1人に平均1分かかるときの、平均の待ち時間（分） */
const waitOf = (arriving: number) => arriving / (CAPACITY - arriving);

const minutes = (value: number) => `${Number(value.toFixed(1))}分`;

function resultOf(arriving: number): string {
  const wait = minutes(waitOf(arriving));
  if (arriving <= 30) return `平均の待ち時間は${wait}です。まだ、ほとんど待ちません。`;
  if (arriving <= 45) return `平均の待ち時間は${wait}です。少しずつ、列ができ始めました。`;
  return `平均の待ち時間は${wait}です。あと少し増えるだけで、列が一気に長くなります。`;
}

export default slide({
  goal: "1時間に来る人を増やして、待ち時間が急に伸び始めるところを見つけてください",
  note: "1時間に60人さばけるレジが1つの、平均の計算です。",
  label: "1時間に来る人",
  min: MIN,
  max: MAX,
  by: STEP,
  start: 30,
  text: (arriving) => `${arriving}人`,
  scene: (arriving) => ({
    picture: {
      kind: "stack",
      pictures: [
        {
          kind: "chart",
          label: `${arriving}人のとき、平均の待ち時間は${minutes(waitOf(arriving))}`,
          x: { name: "1時間に来る人", min: 0, max: CAPACITY },
          y: { name: "待ち時間（分）", min: 0, max: 20 },
          lines: [
            {
              name: "平均の待ち時間",
              points: Array.from({ length: MAX + 1 }, (_, x) => [x, waitOf(x)] as const),
            },
          ],
          dots: [[arriving, waitOf(arriving), "on"]],
        },
        {
          kind: "facts",
          facts: [
            ["利用率", String(Number((arriving / CAPACITY).toFixed(2)))],
            ["待ち時間", minutes(waitOf(arriving)), "on"],
          ],
        },
      ],
    },
    result: resultOf(arriving),
  }),
});
