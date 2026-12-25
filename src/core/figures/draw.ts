import { choose } from "../figure";

export default choose({
  goal: "見たいことを切り替えて、同じ「帽子を1つ注文する」が、別の絵になるのを見てください",
  label: "見たいこと",
  choices: [
    {
      name: "データの流れ",
      picture: {
        kind: "graph",
        label: "DFD。注文が、お客さんから処理を通って表に入る",
        height: 190,
        nodes: [
          { id: "customer", at: [16, 16], text: "お客さん" },
          { id: "order", at: [62, 16], text: "注文を受ける", tone: "on" },
          { id: "orders", at: [84, 52], text: "注文の表" },
          { id: "ship", at: [62, 88], text: "発送する", tone: "on" },
        ],
        links: [
          { from: "customer", to: "order", text: "注文", arrow: true },
          { from: "order", to: "orders", arrow: true },
          { from: "orders", to: "ship", arrow: true },
          { from: "ship", to: "customer", text: "品物", arrow: true },
        ],
      },
      result: "DFDです。注文というデータが、どこを通って、どこにしまわれるかが分かります。",
    },
    {
      name: "使う人",
      picture: {
        kind: "graph",
        label: "ユースケース図。お客さんと店員が、それぞれしたいことにつながる",
        height: 190,
        nodes: [
          { id: "customer", at: [14, 30], text: "お客さん" },
          { id: "order", at: [68, 12], text: "注文する", tone: "on" },
          { id: "check", at: [68, 48], text: "届く日を確かめる", tone: "on" },
          { id: "clerk", at: [14, 86], text: "店員" },
          { id: "ship", at: [68, 86], text: "発送を記録する", tone: "on" },
        ],
        links: [
          { from: "customer", to: "order" },
          { from: "customer", to: "check" },
          { from: "clerk", to: "ship" },
        ],
      },
      result: "ユースケース図です。だれが、何をしたいのかが分かり、作り忘れた機能に気づけます。",
    },
    {
      name: "順番",
      picture: {
        kind: "talk",
        who: ["お客さん", "店のサイト", "支払いの会社"],
        says: [
          [0, 1, "帽子を1つ注文"],
          [1, 2, "支払いをお願い"],
          [2, 1, "終わりました"],
          [1, 0, "注文を受け付けました"],
        ],
      },
      result:
        "シーケンス図です。だれが、だれに、どの順で頼むかが分かり、待つところが見つかります。",
    },
  ],
});
