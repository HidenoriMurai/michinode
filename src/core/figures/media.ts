import { slide } from "../figure";

const BYTES_PER_DOT = 3;
const SAMPLES = 4;

/** 0〜1の座標で見た、笑った顔の絵。描く所が true */
function isInk(x: number, y: number): boolean {
  const from = (cx: number, cy: number) => Math.hypot(x - cx, y - cy);
  const face = from(0.5, 0.5);
  if (face > 0.46) return false;
  if (face > 0.39) return true;
  if (from(0.35, 0.4) < 0.06 || from(0.65, 0.4) < 0.06) return true;
  const mouth = from(0.5, 0.5);
  return y > 0.58 && mouth > 0.21 && mouth < 0.28;
}

/** 1つの点の濃さ。点の中を細かく見て、絵がかかっている割合を出す */
function darkness(column: number, row: number, size: number): number {
  let ink = 0;
  for (let i = 0; i < SAMPLES; i += 1) {
    for (let j = 0; j < SAMPLES; j += 1) {
      const x = (column + (i + 0.5) / SAMPLES) / size;
      const y = (row + (j + 0.5) / SAMPLES) / size;
      if (isInk(x, y)) ink += 1;
    }
  }
  return ink / SAMPLES ** 2;
}

const format = (value: number) => value.toLocaleString("ja-JP");

export default slide({
  goal: "点の細かさを変えて、写真のはっきりさと、データの量を見比べてください",
  note: "1つの点を、赤、緑、青の1バイトずつ、合わせて3バイトで表しています。",
  label: "縦と横の点の数",
  min: 2,
  max: 5,
  start: 3,
  text: (power) => `${2 ** power} × ${2 ** power}`,
  scene: (power) => {
    const size = 2 ** power;
    const dots = size * size;
    const bytes = dots * BYTES_PER_DOT;
    const looks = [
      "何の絵か分かりません",
      "顔のように見えてきました",
      "笑った顔だと分かります",
      "線がなめらかになりました",
    ];
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "pixels",
            label: "笑った顔の絵",
            columns: size,
            pixels: Array.from({ length: dots }, (_, at) =>
              darkness(at % size, Math.floor(at / size), size),
            ),
          },
          {
            kind: "facts",
            facts: [
              ["点の数", `${format(dots)}個`],
              ["データの量", `${format(bytes)}バイト`, "on"],
            ],
          },
        ],
      },
      result: `${looks[power - 2]}。データの量は、${size}×${size}×3で${format(bytes)}バイトです。`,
    };
  },
});
