import { choose } from "../figure";
import type { Picture } from "../picture";

const pictureOf = (order: string, place: string): Picture => ({
  kind: "stack",
  pictures: [
    {
      kind: "facts",
      facts: [
        ["差出人の欄", "店のアドレス"],
        ["確認の結果", "失敗"],
      ],
    },
    {
      kind: "steps",
      steps: [
        ["店の指示を見る", order],
        ["届いた場所", place],
        ["店へ報告を送る", "偽のメールが来たと知らせる"],
      ],
      now: 1,
    },
  ],
});

export default choose({
  goal: "店の名前を偽ったメールが来ました。店の指示を切り替えて、届くか、止まるかを見てください",
  label: "DMARCに書いた、店の指示",
  choices: [
    {
      name: "none",
      picture: pictureOf("何もしない", "受信トレイ"),
      result: "偽のメールが、受信トレイに届きました。店には報告が来るので、悪用に気づけます。",
    },
    {
      name: "quarantine",
      picture: pictureOf("迷惑メールへ", "迷惑メールの箱"),
      result: "偽のメールは、迷惑メールの箱に入りました。間違いがあれば、箱から拾い出せます。",
    },
    {
      name: "reject",
      picture: pictureOf("受け取らない", "どこにも届かない"),
      result: "受け取る側が断りました。お客さんの目には、一度も触れません。",
    },
  ],
});
