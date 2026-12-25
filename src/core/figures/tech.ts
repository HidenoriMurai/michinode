import { walk } from "../figure";
import type { Picture } from "../picture";

const STAGES = [
  ["研究", "とても軽い布ができた"],
  ["開発", "帽子の形にできた"],
  ["商品", "工場で作り、店に並んだ"],
  ["普及", "町でよく見かける"],
] as const;

const pictureOf = (at: number, gate: string, missing: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "steps",
      steps: STAGES.map(([name, note], index) => (index <= at ? [name, note] : [name])),
      now: at,
    },
    {
      kind: "facts",
      facts: [
        ["次の難所", gate, "on"],
        ["足りないもの", missing],
      ],
    },
  ],
});

export default walk({
  goal: "軽い布の技術を、研究から普及まで追って、難所ごとに、何が足りなくなるかを見てください",
  start: {
    picture: pictureOf(0, "魔の川", "使い道"),
    result: "技術はすごいのに、何に使うかが決まっていません。お客さんの困りごとを探す番です。",
  },
  steps: [
    {
      next: "使い道を決める",
      picture: pictureOf(1, "死の谷", "お金と工場"),
      result:
        "帽子にすると決めました。次は、工場で作るための大きなお金が要り、ここで止まる技術がたくさんあります。",
    },
    {
      next: "工場で作る",
      picture: pictureOf(2, "ダーウィンの海", "選ばれる理由"),
      result: "商品になりました。ほかの店の帽子と並ぶので、選ばれる理由と、売る仕組みが要ります。",
    },
    {
      next: "選ばれる",
      picture: pictureOf(3, "なし", "次の技術"),
      result: "広まりました。まねをする店も出てくるので、次の技術の研究は、もう始めておきます。",
    },
  ],
});
