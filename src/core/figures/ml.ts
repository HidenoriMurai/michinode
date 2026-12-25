import { slide } from "../figure";
import type { Picture } from "../picture";

/** 見た回数、使った時間、買ったか。練習には、たまたまの例が2つ混ざっている */
type Example = readonly [x: number, y: number, bought: boolean];
const PRACTICE: readonly Example[] = [
  [8, 50, true],
  [20, 62, true],
  [35, 60, true],
  [50, 78, true],
  [70, 80, true],
  [90, 88, true],
  [25, 28, true],
  [15, 15, false],
  [36, 25, false],
  [45, 30, false],
  [60, 40, false],
  [78, 50, false],
  [92, 55, false],
  [58, 66, false],
];
const REAL: readonly Example[] = [
  [12, 42, true],
  [40, 52, true],
  [55, 60, true],
  [61, 64, true],
  [70, 70, true],
  [30, 60, true],
  [80, 85, true],
  [10, 20, false],
  [23, 31, false],
  [28, 33, false],
  [45, 20, false],
  [50, 35, false],
  [85, 60, false],
  [95, 65, false],
];

type Point = readonly [number, number];
/** 細かさごとの、境目の線。右へ行くほど、練習の例に合わせて曲げてある */
const LINES: readonly { name: string; points: readonly Point[] }[] = [
  {
    name: "横にまっすぐ",
    points: [
      [0, 56],
      [100, 56],
    ],
  },
  {
    name: "ななめ",
    points: [
      [0, 25],
      [100, 75],
    ],
  },
  {
    name: "1か所曲げる",
    points: [
      [0, 25],
      [46, 48],
      [54, 72],
      [64, 72],
      [68, 59],
      [100, 75],
    ],
  },
  {
    name: "全部に合わせる",
    points: [
      [0, 25],
      [16, 33],
      [20, 22],
      [31, 22],
      [34, 42],
      [46, 48],
      [54, 72],
      [64, 72],
      [68, 59],
      [100, 75],
    ],
  },
];

/** 折れ線の、ある横の位置での高さ */
function heightAt(points: readonly Point[], x: number): number {
  const right = Math.max(
    1,
    points.findIndex(([at]) => at >= x),
  );
  const [x0, y0] = points[right - 1] ?? [0, 0];
  const [x1, y1] = points[right] ?? [0, 0];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

const hits = (examples: readonly Example[], points: readonly Point[]) =>
  examples.filter(([x, y, bought]) => y > heightAt(points, x) === bought).length;

const chartOf = (
  label: string,
  examples: readonly Example[],
  points: readonly Point[],
): Picture => ({
  kind: "chart",
  label,
  x: { name: "見た回数", min: 0, max: 100 },
  y: { name: "使った時間", min: 0, max: 100 },
  lines: [{ name: "境目", points, tone: "on" }],
  dots: examples.map(([x, y, bought]) => [x, y, bought ? "on" : undefined]),
});

const RESULTS = [
  "大ざっぱすぎて、練習でも本番でも外れがあります。",
  "練習では2つ外しますが、本番は全部当たりました。",
  "練習の当たりは増えましたが、本番では外れが出始めました。",
  "練習は全部当たったのに、本番では4つも外しました。たまたまの例にまで合わせたからです。",
];

export default slide({
  goal: "分け方を細かくしていき、練習の当たりと、本番の当たりが、どう変わるかを見比べてください",
  note: "色の付いた点が買った人、灰色の点が買わなかった人です。線より上を「買う」と予想します。",
  label: "分け方の細かさ",
  min: 1,
  max: LINES.length,
  start: 1,
  text: (level) => LINES[level - 1]?.name ?? "",
  scene: (level) => {
    const points = LINES[level - 1]?.points ?? [];
    const [practice, real] = [hits(PRACTICE, points), hits(REAL, points)];
    return {
      picture: {
        kind: "side",
        sides: [
          {
            title: "練習の例",
            note: `${PRACTICE.length}人中 ${practice}人 当たり`,
            picture: chartOf("練習の例と、境目の線", PRACTICE, points),
          },
          {
            title: "本番の例",
            note: `${REAL.length}人中 ${real}人 当たり`,
            picture: chartOf("本番の例と、境目の線", REAL, points),
          },
        ],
      },
      result: RESULTS[level - 1] ?? "",
    };
  },
});
