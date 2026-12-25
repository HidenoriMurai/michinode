import { slide } from "../figure";

const format = (value: number) => value.toLocaleString("ja-JP");
const MAX = 6;

export default slide({
  goal: "データの件数を増やして、3つのやり方で、手間の増え方が違うのを見てください",
  note: "手間は、比べる回数の目安です。",
  label: "データの件数",
  min: 1,
  max: MAX,
  start: 3,
  text: (power) => `${2 ** power}件`,
  scene: (power) => {
    const count = 2 ** power;
    return {
      picture: {
        kind: "bars",
        max: 4 ** MAX,
        bars: [
          ["半分ずつ捨てる　O(log n)", power, `${power}回`, "on"],
          ["端から順に見る　O(n)", count, `${count}回`, "on"],
          ["全員と全員を比べる　O(n²)", count * count, `${format(count * count)}回`, "on"],
        ],
      },
      result:
        power === 1
          ? "2件なら、どのやり方でもほとんど変わりません。"
          : `件数が半分のときと比べると、半分ずつは1回増えただけ、端から順には2倍です。全員どうしは4倍の${format(count * count)}回になりました。`,
    };
  },
});
