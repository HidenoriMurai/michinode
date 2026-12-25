import { choose } from "../figure";
import type { Picture } from "../picture";

const LENGTH = 10;
const LEGEND = [["データを運ぶ、頼む"], ["ほかの仕事", "on"]] as const;

function pictureOf(rows: Extract<Picture, { kind: "timeline" }>["rows"]): Picture {
  return { kind: "timeline", length: LENGTH, rows, legend: LEGEND };
}

export default choose({
  goal: "大きなファイルを読む役を切り替えて、CPUがほかの仕事をできる時間を見比べてください",
  note: "時間の長さは、違いが分かるように決めたものです。",
  label: "データを運ぶ役",
  choices: [
    {
      name: "CPUが運ぶ",
      picture: pictureOf([
        {
          label: "CPU",
          bars: [
            [0, 8, "運ぶ"],
            [8, 2, "", "on"],
          ],
        },
        { label: "運ぶ係（DMA）", bars: [] },
      ]),
      result:
        "10目盛りのうち8目盛りは、運ぶことに付きっきりです。ほかの仕事は2目盛りだけ進みました。",
    },
    {
      name: "運ぶ係に任せる",
      picture: pictureOf([
        {
          label: "CPU",
          bars: [
            [0, 1, ""],
            [1, 8, "ほかの仕事", "on"],
            [9, 1, ""],
          ],
        },
        { label: "運ぶ係（DMA）", bars: [[1, 8, "運ぶ"]] },
      ]),
      result:
        "CPUが使ったのは、頼むときと、終わりの知らせを受けるときだけ。8目盛り分の仕事が進みました。",
    },
  ],
});
