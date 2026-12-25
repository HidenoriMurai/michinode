import { press } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (
  place: string,
  rows: readonly (readonly [string, string])[],
  on: number[],
): Picture => ({
  kind: "stack",
  pictures: [
    { kind: "facts", facts: [["会員の名簿がある場所", place]] },
    { kind: "table", head: ["守りたいこと", "いまの様子"], rows, on },
  ],
});

export default press({
  goal: "会員の名簿を金庫にしまうと、3つのうち、どれが強くなり、どれが弱くなるかを見てください",
  button: "金庫にしまう",
  before: {
    picture: pictureOf(
      "みんなの机の上",
      [
        ["機密性", "弱い。通る人に見える"],
        ["完全性", "弱い。だれでも書き換えられる"],
        ["可用性", "強い。すぐに見られる"],
      ],
      [2],
    ),
    result: "すぐに使えますが、だれに見られ、書き換えられても気づけません。",
  },
  after: {
    picture: pictureOf(
      "鍵のかかる金庫",
      [
        ["機密性", "強い。鍵を持つ人だけ"],
        ["完全性", "強い。勝手に触れない"],
        ["可用性", "弱い。鍵の係を待つ"],
      ],
      [0, 1],
    ),
    result:
      "漏れにくくなった代わりに、係がいないと見られなくなりました。急ぎの問い合わせには困ります。",
  },
});
