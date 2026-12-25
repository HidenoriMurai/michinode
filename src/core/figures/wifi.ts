import { choose } from "../figure";
import type { Picture } from "../picture";

type Rows = Extract<Picture, { kind: "timeline" }>["rows"];

const pictureOf = (rows: Rows): Picture => ({
  kind: "timeline",
  length: 10,
  rows,
  legend: [
    ["届いた", "on"],
    ["ぶつかった", "gone"],
    ["待っている", "off"],
  ],
});

export default choose({
  goal: "スマホが送っている途中で、パソコンも送ろうとします。2台の電波が重なるかを見比べてください",
  label: "送る前に、空いているかを",
  choices: [
    {
      name: "確かめない",
      picture: pictureOf([
        { label: "スマホ", bars: [[0, 4, "写真", "gone"]] },
        { label: "パソコン", bars: [[2, 4, "メール", "gone"]] },
      ]),
      result: "電波が重なってぶつかり、写真もメールも届きませんでした。両方とも送り直しです。",
    },
    {
      name: "確かめる",
      picture: pictureOf([
        { label: "スマホ", bars: [[0, 4, "写真", "on"]] },
        {
          label: "パソコン",
          bars: [
            [2, 3, "待つ", "off"],
            [5, 4, "メール", "on"],
          ],
        },
      ]),
      result:
        "パソコンは、空くのを待ち、少しずらしてから送りました。重ならないので、両方とも届きました。",
    },
  ],
});
