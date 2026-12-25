import { slide } from "../figure";

const TOTAL = 1000;
/** 不正な注文を「不正」と出す割合と、普通の注文を間違えて「不正」と出す割合（%） */
const HIT = 90;
const MISTAKE = 10;

function countsAt(percent: number) {
  const bad = (TOTAL * percent) / 100;
  return { bad, found: (bad * HIT) / 100, mistaken: ((TOTAL - bad) * MISTAKE) / 100 };
}

export default slide({
  goal: "不正な注文の割合を変えて、「不正」と出た注文のうち、本当に不正なのはどれだけかを見てください",
  note: "不正の90%を見つけ、普通の注文の10%を間違える検査です。",
  label: `${TOTAL.toLocaleString("ja-JP")}件のうち、不正な注文`,
  min: 1,
  max: 30,
  start: 1,
  text: (percent) => `${(TOTAL * percent) / 100}件（${percent}%）`,
  scene: (percent) => {
    const { found, mistaken } = countsAt(percent);
    const share = Math.round((found / (found + mistaken)) * 100);
    return {
      picture: {
        kind: "stack",
        pictures: [
          {
            kind: "tiles",
            columns: 20,
            tiles: [
              ["本当に不正", found, "on"],
              ["実は普通", mistaken],
            ],
          },
          { kind: "facts", facts: [["「不正」と出て、本当に不正", `${share}%`, "on"]] },
        ],
      },
      result: `「不正」と出た${found + mistaken}件のうち、本当に不正なのは${found}件です。${
        found < mistaken
          ? "間違いのほうが多くなっています。"
          : found === mistaken
            ? "ちょうど半分です。"
            : "本物のほうが多くなりました。"
      }`,
    };
  },
});
