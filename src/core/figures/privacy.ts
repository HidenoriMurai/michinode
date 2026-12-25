import { choose } from "../figure";

const choiceOf = (name: string, fit: string, consent: string, result: string) => ({
  name,
  picture: {
    kind: "stack" as const,
    pictures: [
      { kind: "facts" as const, facts: [["集めるときに伝えたこと", "商品の発送のため"] as const] },
      {
        kind: "table" as const,
        head: ["確かめること", "答え"],
        rows: [
          ["伝えた範囲の中か", fit],
          ["本人の同意", consent],
        ],
        on: [1],
      },
    ],
  },
  result,
});

export default choose({
  goal: "名簿の使い道を切り替えて、そのまま使えるか、本人の同意がいるかを見てください",
  note: "2026年12月時点の決まりの基本です。例外もあります。",
  label: "名簿の使い道",
  choices: [
    choiceOf("商品を送る", "中", "いらない", "伝えたとおりの使い方なので、そのまま使えます。"),
    choiceOf(
      "配送会社に渡す",
      "中",
      "いらない",
      "発送の仕事を頼むために渡すので、同意はいりません。その代わり、配送会社がきちんと守っているかを、店が見張ります。",
    ),
    choiceOf(
      "新商品の宣伝",
      "外",
      "いる",
      "発送のためとしか伝えていないので、先に同意をもらいます。広告メールなら、メールの法律でも同意が必要です。",
    ),
    choiceOf(
      "よその店に売る",
      "外",
      "いる",
      "ほかの会社に渡すには、原則として本人の同意が必要です。売っても、ただであげても、変わりません。",
    ),
  ],
});
