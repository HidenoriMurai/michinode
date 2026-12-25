import { choose } from "../figure";

const HEAD = ["物", "値段", "売る場所", "知らせ方"] as const;

const choiceOf = (name: string, values: readonly string[], result: string) => ({
  name,
  picture: {
    kind: "table" as const,
    head: ["決めること", "この相手なら"],
    rows: HEAD.map((head, index) => [head, values[index] ?? ""]),
  },
  result,
});

export default choose({
  goal: "届けたいお客さんを切り替えて、合う物、値段、場所、知らせ方が、まとめて変わるのを見てください",
  label: "届けたいお客さん",
  choices: [
    choiceOf(
      "公園に行く親子",
      ["飛ばされない、ひも付き", "2,500円", "駅ビルとネット", "子育てのSNS"],
      "すぐ汚れるので、買いやすい値段にします。買う前に試せる場所があると、選んでもらえます。",
    ),
    choiceOf(
      "山に登る人",
      ["軽くて、水をはじく", "8,000円", "登山用品の店", "登山の雑誌"],
      "命を守る道具なので、値段より性能で選ばれます。くわしい店員のいる店が合います。",
    ),
    choiceOf(
      "贈り物を探す人",
      ["箱に入った、上品な形", "15,000円", "百貨店", "季節の案内状"],
      "安すぎると、贈り物に見えません。包み方や、渡す日に届くことも、品物の一部になります。",
    ),
  ],
});
